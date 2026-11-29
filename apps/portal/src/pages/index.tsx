// NPM Modules
import * as React from 'react';
import Head from 'next/head';
import { generateNextSeo } from 'next-seo/pages';

// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';

// Custom Modules
import { PortalTemplate } from 'components/templates';
import AccountContext from '../utils/context/account.context';

interface PageProps {
    account: AccountDTO;
}

export default class PortalPage extends React.Component<PageProps> {
    static contextType = AccountContext;

    constructor(props: PageProps) {
        super(props);
    }

    render() {
        return (
            <>
                <Head>
                    {generateNextSeo({
                        title: 'Dashboard | Veteran Database',
                        canonical: 'https://app.veterandb.com/',
                        openGraph: { url: 'https://app.veterandb.com/' }
                    })}
                </Head>
                <PortalTemplate pageTitle='Dashboard'>
                    <AccountContext.Consumer>
                        {(context) => (
                            <div className='grow p-3'>
                                <div style={{ height: '64px' }} />
                                <div
                                    className='mx-auto'
                                    style={{
                                        width: '50%',
                                        marginTop: '50px'
                                    }}
                                >
                                    <p>Account Email: {context?.email}</p>
                                    <p>
                                        We have not yet defined what will live in the dashboard. We still need to add
                                        all of the content modules before we come back to this. If you have any ideas,
                                        you can submit them in the roadmap.
                                    </p>
                                </div>
                            </div>
                        )}
                    </AccountContext.Consumer>
                </PortalTemplate>
            </>
        );
    }
}
