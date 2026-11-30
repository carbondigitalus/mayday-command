// NPM Modules
import { render, screen } from '@testing-library/react';
import * as React from 'react';

// Custom Modules
import PublicTemplate from '../../../../src/components/templates/public.template';

jest.mock('@heroui/react', () => ({
    Alert: ({ title, description }: any) => (
        <div role='alert'>
            <p>{title}</p>
            <p>{description}</p>
        </div>
    ),
    Button: ({ children, href, ...props }: any) => {
        /** `as` selects the rendered element in HeroUI; this stub always renders an <a>, so keep it off the DOM */
        const domProps = { ...props };
        delete domProps.as;

        return (
            <a href={href} {...domProps}>
                {children}
            </a>
        );
    },
    Card: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    CardBody: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    CardFooter: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    CardHeader: ({ children, ...props }: any) => <div {...props}>{children}</div>,
    Image: ({ alt, src, ...props }: any) => <img alt={alt} src={src} {...props} />,
    Link: ({ children, href, ...props }: any) => (
        <a href={href} {...props}>
            {children}
        </a>
    )
}));

describe('PublicTemplate', () => {
    describe('render', () => {
        it('renders the logo with the correct alt text', () => {
            render(
                <PublicTemplate>
                    <div />
                </PublicTemplate>
            );

            expect(screen.getByAltText('Mayday Command Logo')).toBeTruthy();
        });

        it('renders the white horizontal logo', () => {
            render(
                <PublicTemplate>
                    <div />
                </PublicTemplate>
            );

            expect(screen.getByAltText('Mayday Command Logo')).toHaveAttribute(
                'src',
                '/img/logo/logo-horizontal-white.png'
            );
        });

        it('renders the login, register, and forgot password links', () => {
            render(
                <PublicTemplate>
                    <div />
                </PublicTemplate>
            );

            expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute('href', '/login');
            expect(screen.getByRole('link', { name: 'Register' })).toHaveAttribute('href', '/register');
            expect(screen.getByRole('link', { name: 'Forgot Password' })).toHaveAttribute('href', '/password/forgot');
        });

        it('preserves the current query string on the login and register links', () => {
            window.history.pushState({}, '', '/register?invitationToken=abc123');

            render(
                <PublicTemplate>
                    <div />
                </PublicTemplate>
            );

            expect(screen.getByRole('link', { name: 'Login' })).toHaveAttribute(
                'href',
                '/login?invitationToken=abc123'
            );
            expect(screen.getByRole('link', { name: 'Register' })).toHaveAttribute(
                'href',
                '/register?invitationToken=abc123'
            );

            window.history.pushState({}, '', '/');
        });

        it('renders the return to website button', () => {
            render(
                <PublicTemplate>
                    <div />
                </PublicTemplate>
            );

            expect(screen.getByRole('link', { name: 'Return to Website' })).toHaveAttribute(
                'href',
                'https://maydaycommand.com'
            );
        });

        it('renders children correctly', () => {
            render(
                <PublicTemplate>
                    <div data-testid='child-content'>Child Content</div>
                </PublicTemplate>
            );

            expect(screen.getByTestId('child-content')).toBeTruthy();
            expect(screen.getByText('Child Content')).toBeTruthy();
        });
    });
});
