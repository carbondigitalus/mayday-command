// NPM Modules
import * as React from 'react';

// Custom Modules
import PortalTemplate from './portal.template';

interface PageProps {
    children: React.ReactNode;
    /** What the browser tab says before `| Mayday Command`, when `pageTitle` doesn't tell this page from another. */
    documentTitle?: string;
    pageTitle: string;
}

/** The wrapper for the admin area's pages: the portal frame with the admin sidebar, for platform admins only. */
export default class AdminTemplate extends React.Component<PageProps> {
    render() {
        return (
            <PortalTemplate documentTitle={this.props.documentTitle} isAdminArea pageTitle={this.props.pageTitle}>
                {this.props.children}
            </PortalTemplate>
        );
    }
}
