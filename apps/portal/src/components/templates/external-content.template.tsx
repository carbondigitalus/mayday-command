// NPM Modules
import * as React from 'react';

// Custom Modules
import PortalTemplate from './portal.template';

interface PageProps {
    children: any;
    pageTitle: string;
}

export default class ExternalContentTemplate extends React.Component<PageProps> {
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
                                    {this.props.pageTitle}
                                </h3>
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
