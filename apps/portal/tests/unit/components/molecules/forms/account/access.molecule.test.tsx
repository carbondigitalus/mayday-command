// NPM Modules
import { act, fireEvent, render, screen } from '@testing-library/react';
import axios from 'axios';
import * as React from 'react';

// Custom Modules
import AccountAccessForm from '@/components/molecules/forms/account/access.molecule';
import AccountContext from '@/utils/context/account.context';

jest.mock('axios');
const mockedAxios = axios as unknown as jest.Mock;

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, isLoading, type, ...props }: any) => (
        <button type={type ?? 'button'} {...props}>
            {isLoading ? 'Loading...' : children}
        </button>
    ),
    Form: ({ children, onSubmit }: any) => (
        <form aria-label={onSubmit ? 'request-role-form' : 'identity-form'} onSubmit={onSubmit}>
            {children}
        </form>
    ),
    Input: ({ label, name, defaultValue, isDisabled, isRequired }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <input
                id={name}
                name={name}
                defaultValue={defaultValue}
                disabled={isDisabled}
                required={isRequired}
                readOnly
            />
        </div>
    ),
    Select: ({ label, name, children, selectedKeys, onSelectionChange }: any) => (
        <div>
            <label htmlFor={name}>{label}</label>
            <select
                id={name}
                name={name}
                value={String(Array.from(selectedKeys ?? [])[0] ?? '')}
                onChange={(event) => onSelectionChange?.(new Set([event.target.value]))}
            >
                <option value='' />
                {React.Children.map(children, (child: any) => (
                    <option key={child.key} value={child.key}>
                        {child.props.children}
                    </option>
                ))}
            </select>
        </div>
    ),
    SelectItem: ({ children }: any) => <>{children}</>,
    Textarea: ({ label, value, onValueChange, isInvalid, errorMessage }: any) => (
        <div>
            <label htmlFor={label}>{label}</label>
            <textarea id={label} value={value} onChange={(event) => onValueChange?.(event.target.value)} />
            {isInvalid && <span>{errorMessage}</span>}
        </div>
    ),
    Checkbox: ({ children, value }: any) => (
        <label>
            <input type='checkbox' value={value} readOnly />
            {children}
        </label>
    ),
    CheckboxGroup: ({ label, children, value, onValueChange, isInvalid, errorMessage }: any) => (
        <fieldset>
            <legend>{label}</legend>
            {React.Children.map(children, (child: any) => (
                <label key={child.props.value}>
                    <input
                        type='checkbox'
                        checked={(value ?? []).includes(child.props.value)}
                        onChange={(event) => {
                            const next = event.target.checked
                                ? [...(value ?? []), child.props.value]
                                : (value ?? []).filter((selected: string) => selected !== child.props.value);
                            onValueChange?.(next);
                        }}
                    />
                    {child.props.children}
                </label>
            ))}
            {isInvalid && <span>{errorMessage}</span>}
        </fieldset>
    )
}));

const account: any = {
    id: 'acc-1',
    accountStatus: 'Active',
    accountType: 'Veteran'
};

const accessList = [
    { id: 'access-1', status: 'active', role: { label: 'Content Author' } },
    {
        id: 'access-2',
        status: 'pending',
        role: { label: 'Course Instructor' }
    },
    {
        id: 'access-3',
        status: 'active',
        role: { label: 'Organization Admin' },
        organization: { name: 'Acme Org' }
    }
];

const roleModules = [
    {
        key: 'cms',
        roleList: [
            {
                id: 'role-blog',
                name: 'author',
                label: 'Content Author',
                isSelfRequestable: true
            }
        ]
    },
    {
        key: 'magazine',
        roleList: [
            {
                id: 'role-mag-columnist',
                name: 'columnist',
                label: 'Magazine Columnist',
                isSelfRequestable: true
            },
            {
                id: 'role-mag-contributor',
                name: 'contributor',
                label: 'Magazine Contributor',
                isSelfRequestable: true
            }
        ]
    },
    {
        key: 'exchange',
        roleList: [
            {
                id: 'role-seller',
                label: 'Exchange Seller',
                isSelfRequestable: true,
                eligibleAccountTypes: ['Veteran', 'Dependent', 'Employee']
            },
            {
                id: 'role-buyer',
                name: 'buyer',
                label: 'Exchange Buyer',
                isSelfRequestable: true,
                eligibleAccountTypes: ['Employee']
            }
        ]
    },
    {
        key: 'cms',
        roleList: [
            {
                id: 'role-cms-editor',
                label: 'CMS Editor',
                isSelfRequestable: false
            }
        ]
    }
];

function mockDefaultResponses() {
    mockedAxios.mockImplementation((config: any) => {
        if (config.method === 'get' && config.url.includes('/access/account/')) {
            return Promise.resolve({ data: { data: accessList } });
        }
        if (config.method === 'get' && config.url.includes('/role/module')) {
            return Promise.resolve({ data: { data: roleModules } });
        }
        return Promise.resolve({ data: {} });
    });
}

describe('AccountAccessForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('render', () => {
        it('renders the account status and account type fields from context', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByLabelText('Account Status')).toHaveValue('Active');
            expect(screen.getByLabelText('Account Type')).toHaveValue('Veteran');
        });

        it('disables the identity fields', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByLabelText('Account Status')).toBeDisabled();
            expect(screen.getByLabelText('Account Type')).toBeDisabled();
        });

        it('fetches the access list and role catalog on mount', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'get',
                url: `${process.env.NEXT_PUBLIC_API_URL}/access/account/acc-1`,
                withCredentials: true
            });
            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'get',
                url: `${process.env.NEXT_PUBLIC_API_URL}/role/module`,
                withCredentials: true
            });
        });

        it('does not fetch the access list when the context has no account id', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={{} as any}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            expect(mockedAxios).not.toHaveBeenCalledWith(
                expect.objectContaining({
                    url: expect.stringContaining('/access/account/')
                })
            );
            expect(screen.getByText("You don't have any additional roles yet.")).toBeTruthy();
        });

        it('renders a row for each access grant with its status and organization', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            // "Content Author" also appears as a role-select option, so it
            // isn't unique on the page - just confirm at least one instance.
            expect(screen.getAllByText('Content Author').length).toBeGreaterThan(0);
            expect(screen.getByText('Course Instructor')).toBeTruthy();
            expect(screen.getByText('Pending Approval')).toBeTruthy();
            expect(screen.getByText(/Acme Org/)).toBeTruthy();
        });

        it('shows an empty state when the account has no additional roles', async () => {
            mockedAxios.mockImplementation((config: any) => {
                if (config.method === 'get' && config.url.includes('/access/account/')) {
                    return Promise.resolve({ data: { data: [] } });
                }
                return Promise.resolve({ data: { data: [] } });
            });

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByText("You don't have any additional roles yet.")).toBeTruthy();
        });

        it('shows an error message when the access list fetch fails', async () => {
            mockedAxios.mockImplementation((config: any) => {
                if (config.method === 'get' && config.url.includes('/access/account/')) {
                    return Promise.reject({
                        response: { data: { message: 'Forbidden.' } }
                    });
                }
                return Promise.resolve({ data: { data: [] } });
            });

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByText('Forbidden.')).toBeTruthy();
        });

        it('shows a default error message when the access list failure carries no response', async () => {
            mockedAxios.mockImplementation((config: any) => {
                if (config.method === 'get' && config.url.includes('/access/account/')) {
                    return Promise.reject(new Error('Network Error'));
                }
                return Promise.resolve({ data: { data: [] } });
            });

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByText('Unable to load your roles.')).toBeTruthy();
        });

        it('only offers self-requestable roles the account type is eligible for', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByRole('option', { name: 'Content Author' })).toBeTruthy();
            expect(screen.getByRole('option', { name: 'Exchange Seller' })).toBeTruthy();
            expect(screen.queryByText('Exchange Buyer')).toBeNull();
            expect(screen.queryByText('CMS Editor')).toBeNull();
        });

        it('shows a message when there are no roles available to request', async () => {
            mockedAxios.mockImplementation((config: any) => {
                if (config.method === 'get' && config.url.includes('/role/module')) {
                    return Promise.resolve({ data: { data: [] } });
                }
                return Promise.resolve({ data: { data: [] } });
            });

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByText('There are no roles available to request right now.')).toBeTruthy();
        });

        it('logs an error without throwing when the role catalog fetch fails', async () => {
            const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);

            mockedAxios.mockImplementation((config: any) => {
                if (config.method === 'get' && config.url.includes('/role/module')) {
                    return Promise.reject(new Error('Network Error'));
                }
                return Promise.resolve({ data: { data: [] } });
            });

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            expect(consoleLogSpy).toHaveBeenCalledWith('Error Received:\n', expect.any(Error));

            consoleLogSpy.mockRestore();
        });
    });

    describe('preselectedRole', () => {
        const renderWith = async (preselectedRole?: string) => {
            mockDefaultResponses();
            let rerenderForm: (ui: React.ReactElement) => void = () => undefined;
            await act(async () => {
                ({ rerender: rerenderForm } = render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm preselectedRole={preselectedRole} />
                    </AccountContext.Provider>
                ));
            });
            return rerenderForm;
        };

        it('preselects the named role in the dropdown', async () => {
            await renderWith('magazine:contributor');

            expect(screen.getByLabelText('Role')).toHaveValue('role-mag-contributor');
        });

        it('preselects the columnist role too, ignoring case', async () => {
            await renderWith('Magazine:Columnist');

            expect(screen.getByLabelText('Role')).toHaveValue('role-mag-columnist');
        });

        it('selects nothing when no role is named', async () => {
            await renderWith(undefined);

            expect(screen.getByLabelText('Role')).toHaveValue('');
        });

        it.each(['jobs:recruiter', 'cms:editor', 'exchange:buyer', 'nonsense'])(
            'ignores %s, which is unknown, not self-requestable, or not open to this account type',
            async (role) => {
                await renderWith(role);

                expect(screen.getByLabelText('Role')).toHaveValue('');
            }
        );

        it('applies a role named after the form has already loaded', async () => {
            const rerenderForm = await renderWith(undefined);

            await act(async () => {
                rerenderForm(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm preselectedRole='magazine:columnist' />
                    </AccountContext.Provider>
                );
            });

            expect(screen.getByLabelText('Role')).toHaveValue('role-mag-columnist');
        });

        it('only selects: it does not submit a request until Request is pressed', async () => {
            await renderWith('magazine:contributor');

            expect(mockedAxios).not.toHaveBeenCalledWith(expect.objectContaining({ method: 'post' }));
        });

        it('submits the preselected role when the account presses Request', async () => {
            await renderWith('cms:author');

            mockedAxios.mockImplementationOnce(() => Promise.resolve({ data: { data: { status: 'active' } } }));

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'request-role-form' }));
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: `${process.env.NEXT_PUBLIC_API_URL}/access/self`,
                data: { roleID: 'role-blog' },
                withCredentials: true
            });
        });

        it('lets the account change the selection away from the preselected role', async () => {
            await renderWith('magazine:contributor');

            fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'role-mag-columnist' } });

            expect(screen.getByLabelText('Role')).toHaveValue('role-mag-columnist');
        });
    });

    describe('magazine application gating', () => {
        it('hides the Request button and shows the application form for magazine:columnist', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'role-mag-columnist' } });

            expect(screen.queryByRole('button', { name: 'Request' })).toBeNull();
            expect(screen.getByRole('button', { name: 'Submit Application' })).toBeTruthy();
        });

        it('hides the Request button and shows the application form for magazine:contributor', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'role-mag-contributor' } });

            expect(screen.queryByRole('button', { name: 'Request' })).toBeNull();
            expect(screen.getByRole('button', { name: 'Submit Application' })).toBeTruthy();
        });

        it('shows the Request button and no application form for a non-magazine role', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            fireEvent.change(screen.getByLabelText('Role'), { target: { value: 'role-blog' } });

            expect(screen.getByRole('button', { name: 'Request' })).toBeTruthy();
            expect(screen.queryByRole('button', { name: 'Submit Application' })).toBeNull();
        });
    });

    describe('handleRequestSubmit', () => {
        it('submits the selected role and shows a pending message when approval is required', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            fireEvent.change(screen.getByLabelText('Role'), {
                target: { value: 'role-blog' }
            });

            mockedAxios.mockImplementationOnce(() => Promise.resolve({ data: { data: { status: 'pending' } } }));

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'request-role-form' }));
            });

            expect(mockedAxios).toHaveBeenCalledWith({
                method: 'post',
                url: `${process.env.NEXT_PUBLIC_API_URL}/access/self`,
                data: { roleID: 'role-blog' },
                withCredentials: true
            });
            expect(screen.getByText('Your request has been submitted and is awaiting approval.')).toBeTruthy();
        });

        it('shows a granted message when the role is active immediately', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            fireEvent.change(screen.getByLabelText('Role'), {
                target: { value: 'role-blog' }
            });

            mockedAxios.mockImplementationOnce(() => Promise.resolve({ data: { data: { status: 'active' } } }));

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'request-role-form' }));
            });

            expect(screen.getByText('Role granted!')).toBeTruthy();
        });

        it('shows an error message when the request fails', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            fireEvent.change(screen.getByLabelText('Role'), {
                target: { value: 'role-blog' }
            });

            mockedAxios.mockImplementationOnce(() =>
                Promise.reject({
                    response: {
                        data: { message: 'You already have that role.' }
                    }
                })
            );

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'request-role-form' }));
            });

            expect(screen.getByText('You already have that role.')).toBeTruthy();
        });

        it('shows a default error message when the request failure carries no response', async () => {
            mockDefaultResponses();

            await act(async () => {
                render(
                    <AccountContext.Provider value={account}>
                        <AccountAccessForm />
                    </AccountContext.Provider>
                );
            });

            fireEvent.change(screen.getByLabelText('Role'), {
                target: { value: 'role-blog' }
            });

            mockedAxios.mockImplementationOnce(() => Promise.reject(new Error('Network Error')));

            await act(async () => {
                fireEvent.submit(screen.getByRole('form', { name: 'request-role-form' }));
            });

            expect(screen.getByText('Unable to submit that request.')).toBeTruthy();
        });
    });
});
