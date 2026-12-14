// NPM Modules
import { Alert, Chip, Link, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Shared Modules
import DepartmentDTO from '@mayday-command/utils/dtos/Department.dto';

// Custom Modules
import { AdminTemplate } from 'components/templates';

/** The departments, and the request's loading and error state. */
interface PageState {
    departments: DepartmentDTO[];
    errorMessage: string;
    isError: boolean;
    isLoading: boolean;
}

/** Platform admins' list of every department, inactive ones included. */
export default class AdminDepartmentsPage extends React.Component<Record<string, never>, PageState> {
    constructor(props: Record<string, never>) {
        super(props);

        this.state = { departments: [], errorMessage: '', isError: false, isLoading: true };
    }

    componentDidMount(): void {
        this.onLoadDepartments();
    }

    private async onLoadDepartments() {
        return await axios({
            method: 'get',
            url: `${process.env.NEXT_PUBLIC_API_URL}/department`,
            withCredentials: true
        })
            .then((res) => {
                this.setState({ departments: res.data.data, isLoading: false });
            })
            .catch((error) => {
                this.setState({
                    errorMessage: error.response?.data?.message ?? 'Unable to load departments.',
                    isError: true,
                    isLoading: false
                });
                console.log('Error Received:\n', error);
            });
    }

    render() {
        const { departments, errorMessage, isError, isLoading } = this.state;

        return (
            <AdminTemplate documentTitle='Departments | Admin' pageTitle='Department Administration'>
                <div className='page-content'>
                    <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>
                        Departments
                    </h1>

                    <div className='flex justify-end mb-4'>
                        <Link
                            className='bg-safetyYellow font-bold px-4 py-2 rounded-lg text-black uppercase'
                            href='/admin/departments/create'
                        >
                            Create Department
                        </Link>
                    </div>

                    {isError && (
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

                    {isLoading && <p>Loading departments...</p>}

                    {!isLoading && !isError && departments.length === 0 && <p>There are no departments yet.</p>}

                    {!isLoading && departments.length > 0 && (
                        <Table
                            aria-label='Departments'
                            classNames={{ th: 'bg-black font-bold text-safetyYellow text-sm' }}
                        >
                            <TableHeader>
                                <TableColumn>Name</TableColumn>
                                <TableColumn>Code</TableColumn>
                                <TableColumn>Members</TableColumn>
                                <TableColumn>Status</TableColumn>
                                <TableColumn>Last updated</TableColumn>
                            </TableHeader>
                            <TableBody>
                                {departments.map((department) => (
                                    <TableRow key={department.id}>
                                        <TableCell>
                                            <Link
                                                className='font-bold text-black text-sm underline'
                                                href={`/admin/departments/${department.id}`}
                                            >
                                                {department.name}
                                            </Link>
                                        </TableCell>
                                        <TableCell>{department.code}</TableCell>
                                        <TableCell>{department.memberCount}</TableCell>
                                        <TableCell>
                                            <Chip color={department.isActive ? 'success' : 'danger'} variant='solid'>
                                                {department.isActive ? 'Active' : 'Inactive'}
                                            </Chip>
                                        </TableCell>
                                        <TableCell>
                                            {department.updatedOn &&
                                                new Date(department.updatedOn).toLocaleDateString('en-US')}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </div>
            </AdminTemplate>
        );
    }
}
