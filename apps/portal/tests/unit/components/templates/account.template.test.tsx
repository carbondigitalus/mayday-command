// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import AccountTemplate from '../../../../src/components/templates/account.template';

jest.mock('../../../../src/components/templates/portal.template', () => {
    return function MockPortalTemplate(props: { children: React.ReactNode; pageTitle: string }) {
        return (
            <div data-testid='portal-template' data-page-title={props.pageTitle}>
                {props.children}
            </div>
        );
    };
});

/** Renders the wrapper on the security section. */
function renderTemplate() {
    return render(
        <AccountTemplate activeTab='security' heading='Security'>
            <p>Page content</p>
        </AccountTemplate>
    );
}

describe('AccountTemplate', () => {
    it('wraps the content in the portal frame, with the heading', () => {
        renderTemplate();

        expect(screen.getByTestId('portal-template').getAttribute('data-page-title')).toBe('My Account');
        expect(screen.getByRole('heading', { name: 'Security' })).toBeTruthy();
        expect(screen.getByText('Page content')).toBeTruthy();
    });

    it.each([
        ['Account', '/account'],
        ['Security', '/account/security'],
        ['Invites', '/account/invites'],
        ['Settings', '/account/settings'],
        ['Notifications', '/account/notifications']
    ])('links %s to %s', (title, href) => {
        renderTemplate();

        expect(screen.getByRole('link', { name: title }).getAttribute('href')).toBe(href);
    });

    it('marks only the current section as the current page', () => {
        renderTemplate();

        const current = screen.getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page');

        expect(current.map((link) => link.textContent)).toEqual(['Security']);
    });
});
