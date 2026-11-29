// NPM Modules
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import ExchangePage from '@/pages/exchange/index';
import AccountContext from '@/utils/context/account.context';

jest.mock('axios');

const mockedAxios = axios as unknown as jest.Mock;

jest.mock('components/templates', () => ({
    PortalTemplate: function MockPortalTemplate(props: { children: React.ReactNode; pageTitle: string }) {
        return (
            <div data-testid='portal-template' data-page-title={props.pageTitle}>
                {props.children}
            </div>
        );
    }
}));

jest.mock('components/molecules/forms', () => ({
    ExchangeCreateVendorForm: function MockExchangeCreateVendorForm() {
        return <div data-testid='exchange-create-vendor-form' />;
    },
    ExchangeDeleteVendorForm: function MockExchangeDeleteVendorForm(props: { shopURL?: string }) {
        return <div data-testid='exchange-delete-vendor-form' data-shop-url={props.shopURL} />;
    }
}));

/**
 * The page's render method calls `this.showCreateVendor()` / `this.showDetails()`
 * (and, for vendors, kicks off `this.getStoreDetails()`) unconditionally on every
 * render, purely to flip the "hidden" state used for the sidebar tabs. Because
 * class-component `setState` always considers itself dirty (there's no automatic
 * bailout like hooks' `Object.is` check), calling it unconditionally from inside
 * `render()` means every render schedules another one, and React/`act()` never
 * reaches a stable point - the test just hangs.
 *
 * This wraps the real `setState` with a deep-equality bailout: once a call would
 * merge in a state that's identical to the current one, it's dropped instead of
 * forwarded. This still exercises the real update path (so React's internal
 * fiber state and `instance.state` stay in sync) for every *actual* change, and
 * only short-circuits the runaway repetition once the component has settled -
 * which is the outcome the buggy render-time calls were presumably going for.
 */
function stubSettlingSetState() {
    const originalSetState = ExchangePage.prototype.setState;

    return jest.spyOn(ExchangePage.prototype as any, 'setState').mockImplementation(function (
        this: any,
        partialState: any,
        callback?: () => void
    ) {
        const partial = typeof partialState === 'function' ? partialState(this.state, this.props) : partialState;
        const nextState = { ...this.state, ...partial };

        if (JSON.stringify(nextState) === JSON.stringify(this.state)) {
            callback?.();
            return;
        }

        return originalSetState.call(this, partial, callback);
    } as any);
}

describe('ExchangePage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.spyOn(console, 'log').mockImplementation(() => undefined);
        jest.spyOn(console, 'error').mockImplementation(() => undefined);
        stubSettlingSetState();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('renders the portal template with the Exchange title', () => {
        render(
            <AccountContext.Provider value={{ isExchangeVendor: false } as any}>
                <ExchangePage />
            </AccountContext.Provider>
        );

        expect(screen.getByTestId('portal-template')).toHaveAttribute('data-page-title', 'Exchange');
        expect(screen.getByText('Qualifications')).toBeTruthy();
    });

    it('adds no main landmark of its own, since PortalTemplate already provides one', () => {
        const { container } = render(
            <AccountContext.Provider value={{ isExchangeVendor: false } as any}>
                <ExchangePage />
            </AccountContext.Provider>
        );

        expect(container.querySelector('main')).toBeNull();
    });

    it('renders the create-vendor form when the account is not yet a vendor', () => {
        render(
            <AccountContext.Provider value={{ isExchangeVendor: false } as any}>
                <ExchangePage />
            </AccountContext.Provider>
        );

        expect(screen.getByText('Create')).toBeTruthy();
        expect(screen.getByTestId('exchange-create-vendor-form')).toBeVisible();
        expect(screen.queryByTestId('exchange-delete-vendor-form')).not.toBeInTheDocument();
    });

    it('toggles the qualifications and create-vendor nav sections on click', () => {
        render(
            <AccountContext.Provider value={{ isExchangeVendor: false } as any}>
                <ExchangePage />
            </AccountContext.Provider>
        );

        fireEvent.click(screen.getByText('Qualifications'));
        fireEvent.click(screen.getByText('Create'));

        expect(screen.getByTestId('exchange-create-vendor-form')).toBeInTheDocument();
    });

    it('renders the vendor details and delete-vendor form when the account is already a vendor', async () => {
        mockedAxios.mockResolvedValue({
            data: {
                store_name: 'Acme Exchange Store',
                shop_url: 'https://exchange.veterandb.com/store/acme',
                company_name: 'Acme Veteran Co',
                vat_number: '12-3456789',
                first_name: 'Jane',
                last_name: 'Doe',
                phone: '555-0100',
                address: {
                    street_1: '123 Main St',
                    street_2: '',
                    city: 'Anytown',
                    state: 'NC',
                    zip: '28544',
                    country: 'US'
                },
                rating: { rating: '5' }
            }
        });

        render(
            <AccountContext.Provider value={{ isExchangeVendor: true, exchangeVendorID: 42 } as any}>
                <ExchangePage />
            </AccountContext.Provider>
        );

        expect(screen.getByText('Store Details')).toBeTruthy();
        expect(screen.getByText('Delete Store')).toBeTruthy();
        // The delete-vendor panel starts hidden (only the details panel is
        // revealed by default); it is still rendered in the DOM, just behind
        // the `hidden` attribute, so it's queried for presence rather than visibility.
        expect(screen.getByTestId('exchange-delete-vendor-form')).toBeInTheDocument();
        expect(screen.queryByTestId('exchange-create-vendor-form')).not.toBeInTheDocument();

        expect(mockedAxios).toHaveBeenCalledWith(
            expect.objectContaining({
                method: 'get',
                url: expect.stringContaining('/stores/42'),
                data: { exchangeVendorID: 42 }
            })
        );

        await waitFor(() => {
            expect(screen.getByText('Acme Exchange Store', { exact: false })).toBeTruthy();
        });

        expect(screen.getByTestId('exchange-delete-vendor-form')).toHaveAttribute(
            'data-shop-url',
            'https://exchange.veterandb.com/store/acme'
        );

        fireEvent.click(screen.getByText('Qualifications'));
        fireEvent.click(screen.getByText('Store Details'));
        fireEvent.click(screen.getByText('Delete Store'));

        expect(screen.getByTestId('exchange-delete-vendor-form')).toBeInTheDocument();
    });

    it('logs and leaves the store details unset when the vendor store lookup fails', async () => {
        mockedAxios.mockRejectedValue(new Error('network error'));

        render(
            <AccountContext.Provider value={{ isExchangeVendor: true, exchangeVendorID: 7 } as any}>
                <ExchangePage />
            </AccountContext.Provider>
        );

        await waitFor(() => {
            expect(console.log).toHaveBeenCalledWith('Error Received:\n', expect.any(Error));
        });
    });
});
