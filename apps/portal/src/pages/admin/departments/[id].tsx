// NPM Modules
import { Alert, Tab } from '@heroui/react';
import axios from 'axios';
import { withRouter } from 'next/router';
import type { NextRouter } from 'next/router';
import * as React from 'react';

// Shared Modules
import DepartmentDTO from '@mayday-command/utils/dtos/Department.dto';

// Custom Modules
import DepartmentDetailsForm from 'components/molecules/forms/department/details.molecule';
import DepartmentMembersForm from 'components/molecules/forms/department/members.molecule';
import URLTabs from 'components/molecules/url-tabs.molecule';
import { AdminTemplate } from 'components/templates';
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';

/** The router, for the department ID in the URL. */
interface PageProps {
    router: NextRouter;
}

/** The department, and the request's loading and error state. */
interface PageState {
    department: DepartmentDTO | null;
    errorMessage: string;
    isLoading: boolean;
}

/** Platform admins' page for editing one department. */
class AdminDepartmentPage extends React.Component<PageProps, PageState> {
    constructor(props: PageProps) {
        super(props);

        this.state = { department: null, errorMessage: '', isLoading: true };
    }

    componentDidMount(): void {
        this.onLoadDepartment();
    }

    /** On a hard load Next fills in `router.query.id` only after hydration, once the component has mounted. */
    componentDidUpdate(previousProps: PageProps): void {
        if (previousProps.router.query.id !== this.props.router.query.id) {
            this.onLoadDepartment();
        }
    }

    private get departmentID(): string {
        return String(this.props.router.query.id ?? '');
    }

    private async onLoadDepartment() {
        if (!this.departmentID) {
            return;
        }

        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/department/${this.departmentID}`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ department: res.data.data, isLoading: false });
            })
            .catch((error) => {
                this.setState({ errorMessage: getAPIErrorMessage(error), isLoading: false });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const { department, errorMessage, isLoading } = this.state;

        return (
            <AdminTemplate documentTitle='Department Details | Admin' pageTitle='Department Administration'>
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

                    {isLoading && <p>Loading department...</p>}

                    {department && (
                        <>
                            <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>
                                {department.name}
                            </h1>
                            {/** Both panels stay mounted, so switching tabs keeps edits and the member list. */}
                            <URLTabs aria-label='Department sections' className='mb-4' destroyInactiveTabPanel={false}>
                                <Tab key='details' title='Details'>
                                    <div className='max-w-2xl w-full'>
                                        <DepartmentDetailsForm
                                            department={department}
                                            key={department.id}
                                            onSaved={(saved) =>
                                                this.setState({ department: { ...department, ...saved } })
                                            }
                                        />
                                    </div>
                                </Tab>
                                <Tab key='members' title='Members'>
                                    <div className='max-w-2xl w-full'>
                                        <DepartmentMembersForm
                                            departmentID={this.departmentID}
                                            key={department.id}
                                            memberList={department.accountList ?? []}
                                        />
                                    </div>
                                </Tab>
                            </URLTabs>
                        </>
                    )}
                </div>
            </AdminTemplate>
        );
    }
}

export default withRouter(AdminDepartmentPage);
