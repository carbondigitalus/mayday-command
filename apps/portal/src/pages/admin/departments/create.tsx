// NPM Modules
import * as React from 'react';

// Custom Modules
import DepartmentCreateForm from 'components/molecules/forms/department/create.molecule';
import { AdminTemplate } from 'components/templates';

/** Platform admins' page for adding a department. */
export default class AdminDepartmentCreatePage extends React.Component {
    render() {
        return (
            <AdminTemplate documentTitle='Create Department | Admin' pageTitle='Department Administration'>
                <div className='page-content'>
                    <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>
                        Create Department
                    </h1>
                    <div className='max-w-2xl w-full'>
                        <DepartmentCreateForm />
                    </div>
                </div>
            </AdminTemplate>
        );
    }
}
