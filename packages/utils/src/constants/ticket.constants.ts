/** The value of the ticket list's `status` filter that means every ticket not yet finished: everything except Closed
 * and Locked. The API accepts it in place of a single status, and the portal offers it as a choice. */
export const activeStatusFilter = 'active';

/** The value of the ticket list's `departmentID` filter that means the departments the signed-in account belongs to.
 * The API accepts it in place of a department's ID, and the portal offers it as a choice. */
export const myDepartmentsFilter = 'mine';
