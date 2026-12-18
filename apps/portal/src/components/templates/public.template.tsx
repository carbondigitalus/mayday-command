// NPM Modules
import { Button, Card, CardBody, CardFooter, CardHeader, Image, Link } from '@heroui/react';
import * as React from 'react';

// Shared Modules
import { logos } from '@mayday-command/branding-config';

// Custom Modules
import SkipLink, { mainContentID } from 'components/atoms/skip-link.atom';

interface PageProps {
    children: React.ReactNode;
}

/** The layout for the signed-out pages (login, register, password, verification, and invitations): a centered card
 * with the logo, the page content, and links between those pages. */
export default class PublicTemplate extends React.Component<PageProps> {
    /**
     * Appends the current page's query string (e.g. a pending
     * `invitationToken`) onto `path`, so switching between Login and
     * Register via the footer doesn't drop it.
     */
    private withCurrentQuery(path: string): string {
        if (typeof window === 'undefined' || !window.location.search) {
            return path;
        }
        return `${path}${window.location.search}`;
    }

    render() {
        return (
            <>
                <SkipLink />
                <main
                    className='bg-safetyYellow flex items-center justify-center min-h-dvh outline-none'
                    id={mainContentID}
                    tabIndex={-1}
                >
                    <div className='px-4 py-8 w-full sm:py-12'>
                        <Card className='bg-black mx-auto p-2 shadow-2xl w-full max-w-xl sm:p-5 [&_[data-slot=error-message]]:text-danger-300'>
                            <CardHeader className='flex flex-col gap-3'>
                                <Image
                                    alt={logos.horizontalWhite.alt}
                                    classNames={{ img: 'w-full', wrapper: 'mx-auto w-[70%] max-w-xs sm:max-w-md' }}
                                    src={logos.horizontalWhite.path}
                                />
                            </CardHeader>
                            <CardBody>{this.props.children}</CardBody>
                            <CardFooter className='flex flex-col mb-3 text-white'>
                                <div className='flex flex-wrap gap-x-2 items-center justify-center my-2'>
                                    <Link href={this.withCurrentQuery('/login')} className='p-3 text-white'>
                                        Login
                                    </Link>
                                    &middot;
                                    <Link href={this.withCurrentQuery('/register')} className='p-3 text-white'>
                                        Register
                                    </Link>
                                    &middot;
                                    <Link href='/password/forgot' className='p-3 text-white'>
                                        Forgot Password
                                    </Link>
                                </div>
                                <Button
                                    as={Link}
                                    href='https://maydaycommand.com'
                                    target='_blank'
                                    className='border-safetyYellow font-bold text-safetyYellow uppercase w-full sm:w-1/2'
                                    variant='bordered'
                                >
                                    Return to Website
                                </Button>
                            </CardFooter>
                        </Card>
                    </div>
                </main>
            </>
        );
    }
}
