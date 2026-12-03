// NPM Modules
import type { GetServerSidePropsResult } from 'next';
import * as React from 'react';

/** There is no admin home page yet, so `/admin` forwards to the first admin section. The redirect is temporary, so
 * that browsers don't remember it once there is one. */
export async function getServerSideProps(): Promise<GetServerSidePropsResult<Record<string, never>>> {
    return { redirect: { destination: '/admin/accounts', permanent: false } };
}

/** Never shown: the server redirects first. */
export default class AdminIndexPage extends React.Component {
    render() {
        return null;
    }
}
