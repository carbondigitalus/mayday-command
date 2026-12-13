// NPM Modules
import * as React from 'react';

// Custom Modules
import TagCreateForm from 'components/molecules/forms/tag/create.molecule';
import { AdminTemplate } from 'components/templates';

/** Platform admins' page for adding a tag. */
export default class AdminTagCreatePage extends React.Component {
    render() {
        return (
            <AdminTemplate documentTitle='Create Tag | Admin' pageTitle='Tag Administration'>
                <div className='mx-20 my-10'>
                    <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>
                        Create Tag
                    </h1>
                    <div className='w-2xl'>
                        <TagCreateForm />
                    </div>
                </div>
            </AdminTemplate>
        );
    }
}
