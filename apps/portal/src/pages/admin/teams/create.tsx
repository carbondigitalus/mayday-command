// NPM Modules
import * as React from 'react';

// Custom Modules
import TeamCreateForm from 'components/molecules/forms/team/create.molecule';
import { AdminTemplate } from 'components/templates';

/** Platform admins' page for adding a team. */
export default class AdminTeamCreatePage extends React.Component {
    render() {
        return (
            <AdminTemplate documentTitle='Create Team | Admin' pageTitle='Team Administration'>
                <div className='page-content'>
                    <h1 className='border-b-4 border-safetyYellow font-bold mb-6 pb-2 text-3xl text-black'>
                        Create Team
                    </h1>
                    <div className='max-w-2xl w-full'>
                        <TeamCreateForm />
                    </div>
                </div>
            </AdminTemplate>
        );
    }
}
