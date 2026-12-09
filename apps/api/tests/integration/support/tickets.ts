// Custom Modules
import Client from './client';

/** Creates a ticket through the API as `client`, which has to be signed in as staff or a member of the organization.
 * @returns The new ticket's ID.
 * @throws Error when the API doesn't answer 201. */
export async function createTicket(client: Client, fields: Record<string, unknown>): Promise<string> {
    const response = await client.post('/ticket', { body: 'Something is wrong.', subject: 'Help', ...fields });

    if (response.status !== 201) {
        throw new Error(`Creating a ticket answered ${response.status}: ${JSON.stringify(response.body)}`);
    }

    return response.body.data.id;
}

/** The ticket as `client` sees it: its fields, messages and events.
 * @throws Error when the API doesn't answer 200. */
export async function readTicket(client: Client, ticketID: string) {
    const response = await client.get(`/ticket/${ticketID}`);

    if (response.status !== 200) {
        throw new Error(`Reading ticket ${ticketID} answered ${response.status}: ${JSON.stringify(response.body)}`);
    }

    return response.body.data;
}
