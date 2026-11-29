// NPM Modules
import * as React from 'react';
import { Button } from '@heroui/react';

// Custom Modules
import PortalTemplate from './portal.template';

interface PageProps {
    children: any;
    pageTitle: string;
}

export default class ContentArchiveTemplate extends React.Component<PageProps> {
    constructor(props: PageProps) {
        super(props);
    }

    render() {
        return (
            <PortalTemplate pageTitle={this.props.pageTitle}>
                <div className='grow p-3 mx-auto bg-sandLight' style={{ marginTop: '50px', maxWidth: '80%' }}>
                    <div style={{ height: '64px' }} />
                    <div
                        className='bg-white rounded-lg'
                        style={{
                            boxShadow:
                                '0 1px 5px 0 rgba(0,0,0,0.12), 0 2px 2px 0 rgba(0,0,0,0.14), 0 3px 1px -2px rgba(0,0,0,0.2)',
                            minHeight: '80vh',
                            padding: '40px'
                        }}
                    >
                        <div className='grid grid-cols-12 gap-4'>
                            <div className='col-span-4'>
                                <h3
                                    className='text-left font-medium'
                                    style={{
                                        color: '#36421b',
                                        fontSize: '2.5em'
                                    }}
                                >
                                    {`${this.props.pageTitle} Listings`}
                                </h3>
                            </div>
                            <div className='col-span-8 flex flex-row justify-end'>
                                <Button
                                    id='create-content'
                                    className='form_btn vdb-button-dark'
                                    as='a'
                                    href={`/${this.props.pageTitle.toLowerCase()}/create`}
                                >
                                    {`Add ${this.props.pageTitle}`}
                                </Button>
                            </div>
                        </div>
                        <br></br>
                        {this.props.children}
                    </div>
                </div>
            </PortalTemplate>
        );
    }
}
