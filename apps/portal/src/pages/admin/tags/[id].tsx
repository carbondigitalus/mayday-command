// NPM Modules
import { Alert } from '@heroui/react';
import axios from 'axios';
import { withRouter } from 'next/router';
import type { NextRouter } from 'next/router';
import * as React from 'react';

// Shared Modules
import TagDTO from '@mayday-command/utils/dtos/Tag.dto';

// Custom Modules
import TagDetailsForm from 'components/molecules/forms/tag/details.molecule';
import { AdminTemplate } from 'components/templates';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';

/** The router, for the tag ID in the URL. */
interface PageProps {
    router: NextRouter;
}

/** The tag, and the request's loading and error state. */
interface PageState {
    errorMessage: string;
    isLoading: boolean;
    tag: TagDTO | null;
}

/** Platform admins' page for editing or deleting one tag. */
class AdminTagPage extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = { errorMessage: '', isLoading: true, tag: null };
    }

    componentDidMount(): void {
        this.onLoadTag();
    }

    /** On a hard load Next fills in `router.query.id` only after hydration, once the component has mounted. */
    componentDidUpdate(previousProps: PageProps): void {
        if (previousProps.router.query.id !== this.props.router.query.id) {
            this.onLoadTag();
        }
    }

    private get tagID(): string {
        return String(this.props.router.query.id ?? '');
    }

    private async onLoadTag() {
        if (!this.tagID) {
            return;
        }

        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/tag/${this.tagID}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ isLoading: false, tag: res.data.data });
            })
            .catch((error) => {
                this.setState({ errorMessage: getAPIErrorMessage(error), isLoading: false });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const { errorMessage, isLoading, tag } = this.state;

        return (
            <AdminTemplate documentTitle='Tag Details | Admin' pageTitle='Tag Administration'>
                <div className='page-content'>
                    {errorMessage && (
                        <Alert
                            aria-live='assertive'
                            className='mb-4'
                            color='danger'
                            description={errorMessage}
                            role='alert'
                            title='Error Received'
                            variant='faded'
                        />
                    )}

                    {isLoading && <p>Loading tag...</p>}

                    {tag && (
                        <>
                            <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>
                                {tag.label}
                            </h1>
                            <div className='max-w-2xl w-full'>
                                <TagDetailsForm
                                    key={tag.id}
                                    onSaved={(saved) => this.setState({ tag: { ...tag, ...saved } })}
                                    tag={tag}
                                />
                            </div>
                        </>
                    )}
                </div>
            </AdminTemplate>
        );
    }
}

export default withRouter(AdminTagPage);
