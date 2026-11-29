export default interface PasswordResetTokenType {
    /** The encrypted, signed reset token emailed to the account. */
    passwordResetToken: string;
    /** When the token stops working, read from its own `exp`. The reset email states it. */
    passwordResetTokenExpires: Date;
}
