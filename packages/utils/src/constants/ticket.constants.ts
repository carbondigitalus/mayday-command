/** The value of the ticket list's `status` filter that means every ticket not yet finished: everything except Closed
 * and Locked. The API accepts it in place of a single status, and the portal offers it as a choice. */
export const activeStatusFilter = 'active';

/** The value of the ticket list's `teamID` filter that means the teams the signed-in account belongs to.
 * The API accepts it in place of a team's ID, and the portal offers it as a choice. */
export const myTeamsFilter = 'mine';
