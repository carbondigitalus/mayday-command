export default interface InvitationPreviewDTO {
    invitedEmail: string;
    inviterFirstName: string;
    inviterLastName: string;
    organizationName?: string;
    roleLabel: string;
}
