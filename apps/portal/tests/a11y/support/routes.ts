// NPM Modules
import { By } from 'selenium-webdriver';

/** A route to open, as which role, and what shows when it has drawn. */
export interface Route {
    account?: { organizationRole: string };
    path: string;
    ready: By;
    role?: string;
}

export const dashboard = By.xpath('//*[contains(., "Account Email:")]');
export const heading = By.css('h1, h2');

/** The signed-out routes, which the reflow tests visit. */
export const signedOutRoutes: Route[] = [
    { path: '/login', ready: By.css('form') },
    { path: '/register', ready: By.name('firstName') },
    { path: '/password/forgot', ready: By.name('email') },
    { path: '/password/reset?token=reset-token', ready: By.name('password') },
    { path: '/verify/email?token=verify-token', ready: By.name('oneTimePasscode') },
    { path: '/invitation/accept?token=valid-invitation', ready: By.xpath('//button[normalize-space(.)="Accept"]') },
    { path: '/setup/verify?token=verify-token', ready: By.name('oneTimePasscode') },
    { path: '/no-such-page', ready: By.css('h1') }
];

/** The customer routes. */
export const customerRoutes: Route[] = [
    { path: '/', ready: dashboard },
    { path: '/organization', ready: heading },
    { account: { organizationRole: 'organization:admin' }, path: '/organization/organization-1', ready: heading },
    { path: '/ticket', ready: heading },
    { path: '/ticket/create', ready: By.name('subject') },
    { path: '/account', ready: By.name('firstName') },
    { path: '/account/security', ready: heading },
    { path: '/account/invites', ready: heading },
    { path: '/account/settings', ready: heading },
    { path: '/account/notifications', ready: heading }
];

/** The staff and admin routes. */
export const staffRoutes: Route[] = [
    { path: '/ticket/department', ready: heading, role: 'platform:agent' },
    { path: '/ticket/mine', ready: heading, role: 'platform:agent' },
    { path: '/admin/accounts', ready: heading, role: 'platform:admin' },
    { path: '/admin/accounts/account-9', ready: heading, role: 'platform:admin' },
    { path: '/admin/departments', ready: heading, role: 'platform:admin' },
    { path: '/admin/departments/create', ready: By.name('name'), role: 'platform:admin' },
    { path: '/admin/departments/department-1', ready: By.name('name'), role: 'platform:admin' },
    { path: '/admin/tags', ready: heading, role: 'platform:admin' },
    { path: '/admin/tags/create', ready: By.name('label'), role: 'platform:admin' }
];
