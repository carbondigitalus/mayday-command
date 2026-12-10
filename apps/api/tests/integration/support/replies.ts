// Custom Modules
import Client from './client';

/** Replies to the ticket as `client`, with the text `body` and any other form fields in `extra`, such as
 * `isInternal: 'true'`.
 * @throws Error when the API doesn't answer 201. */
export async function createReply(
    client: Client,
    ticketID: string,
    body: string,
    extra: Record<string, string> = {}
): Promise<void> {
    const response = await client.submit(`/ticket/message/${ticketID}`, { body, ...extra }, 'files');

    if (response.status !== 201) {
        throw new Error(`Replying to ticket ${ticketID} answered ${response.status}: ${JSON.stringify(response.body)}`);
    }
}
