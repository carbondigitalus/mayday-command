// NPM Modules
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

// Shared Modules
import AccountRole from '@mayday-command/utils/enums/AccountRole.enum';

// Custom Modules
import { accountRepository } from './accounts';
import { IntegrationApp } from './app';
import Client from './client';
import { tokenOf } from './mailbox';
import Account from 'src/database/account.entity';

/** Creates an organization through the API, as whoever `client` is signed in as.
 * @returns The new organization's ID.
 * @throws Error when the API doesn't answer 201. */
export async function createOrganization(client: Client, name: string): Promise<string> {
    const response = await client.post('/organization', { name });

    if (response.status !== 201) {
        throw new Error(`Creating ${name} answered ${response.status}: ${JSON.stringify(response.body)}`);
    }

    return response.body.data.id;
}

/** Makes `accountID` a member of the organization with `role`, by writing the rows directly. A test uses it to set up
 * a member without going through an invitation, which has its own tests. */
export async function addMember(
    harness: IntegrationApp,
    accountID: string,
    organizationID: string,
    role: AccountRole
): Promise<void> {
    await harness.app
        .get<Repository<Account>>(getRepositoryToken(Account))
        .createQueryBuilder()
        .relation(Account, 'organizationList')
        .of(accountID)
        .add(organizationID);
    await accountRepository(harness).update({ id: accountID }, { role });
}

/** An invitation that was sent: its ID, and the token from the link in its email. */
export interface SentInvitation {
    /** The invitation's ID. */
    id: string;
    /** The token the invitee's link carries. */
    token: string;
}

/** Sends an invitation as `client` by posting to `path`, then reads the token from the real email the invitee gets.
 * @throws Error when the API doesn't answer 201. */
export async function invite(
    harness: IntegrationApp,
    client: Client,
    path: string,
    invitedEmail: string,
    role: AccountRole
): Promise<SentInvitation> {
    const response = await client.post(path, { invitedEmail, role });

    if (response.status !== 201) {
        throw new Error(`Inviting ${invitedEmail} answered ${response.status}: ${JSON.stringify(response.body)}`);
    }

    const email = await harness.mailbox.waitFor({ subject: /^You've been invited/, to: invitedEmail });

    return { id: response.body.data.invitation.id, token: tokenOf(email) };
}
