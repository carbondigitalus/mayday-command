/** Who a transactional email goes to. */
export default interface EmailRecipient {
    /** The email address. */
    address: string;
    /** The person's full name, shown with the address. Left out when it isn't known yet, as for an invitee. */
    name?: string;
}
