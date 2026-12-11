// NPM Modules
import { Button } from '@heroui/react';
import axios from 'axios';
import * as React from 'react';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import { getAPIErrorMessage } from 'utils/helpers/api-error-message';

/** The membership whose role is changed. */
interface ButtonProps {
    accountID: string;
    /** Called with the API's reason when it refuses the change. */
    onError: (errorMessage: string) => void;
    /** Called once the API has saved the new role. */
    onRoleChange: (role: AccountRole) => void;
    organizationID: string;
    /** The role the account holds in the organization now. */
    role: AccountRole;
}

/** Whether the change is being saved. */
interface ButtonState {
    isSaving: boolean;
}

/** Promotes an organization member to admin, or demotes an admin to member. The API refuses to demote the
 * organization's last admin. */
export default class MemberRoleButton extends React.Component<ButtonProps, ButtonState> {
    constructor(props: ButtonProps) {
        super(props);

        this.state = { isSaving: false };
        this.handleClick = this.handleClick.bind(this);
    }

    private async handleClick() {
        const { accountID, organizationID, role } = this.props;
        const nextRole =
            role === AccountRole.OrganizationAdmin ? AccountRole.OrganizationMember : AccountRole.OrganizationAdmin;

        this.setState({ isSaving: true });

        return await axios({
            data: { role: nextRole },
            method: 'patch',
            url: `${process.env.NEXT_PUBLIC_API_URL}/organization/${organizationID}/member/${accountID}`,
            withCredentials: true
        })
            .then(() => {
                this.setState({ isSaving: false });
                this.props.onRoleChange(nextRole);
            })
            .catch((error) => {
                this.setState({ isSaving: false });
                this.props.onError(getAPIErrorMessage(error));
                console.log('Error Received:\n', error);
            });
    }

    render() {
        return (
            <Button
                className='bg-greenDarkest font-bold shrink-0 text-sandLight uppercase'
                isLoading={this.state.isSaving}
                onPress={this.handleClick}
            >
                {this.props.role === AccountRole.OrganizationAdmin ? 'Make Member' : 'Make Admin'}
            </Button>
        );
    }
}
