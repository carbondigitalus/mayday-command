// Custom Modules
import VerificationStatus from '../../../src/enums/VerificationStatus.enum';
import VerificationType from '../../../src/enums/VerificationType.enum';
import isVerified from '../../../src/helpers/isVerified';

/** An account whose email verification has `status`. */
function accountWith(status: VerificationStatus) {
    return {
        verifications: { [VerificationType.Email]: { provider: undefined, status, verifiedOn: null } }
    };
}

describe('isVerified', () => {
    it('is true when the record for the type is verified', () => {
        expect(isVerified(accountWith(VerificationStatus.Verified), VerificationType.Email)).toBe(true);
    });

    it.each([
        ['no account', undefined],
        ['a null account', null],
        ['no verifications', {}],
        ['null verifications', { verifications: null }],
        ['no record for the type', { verifications: {} }]
    ])('is false with %s', (_, account) => {
        expect(isVerified(account, VerificationType.Email)).toBe(false);
    });
});
