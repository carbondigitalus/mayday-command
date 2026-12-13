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
                <div className='mx-20 my-10'>
                    <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>
                        Create Department
                    </h1>
                    <div className='w-2xl'>
                        <DepartmentCreateForm />
                    </div>
                </div>
            </AdminTemplate>
        );
    }
}
