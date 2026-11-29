// Shared Modules
import AccountDTO from '@mayday-command/utils/dtos/Account.dto';

/** What `OnboardingModal` hands every step component, so a new step plugs
 * in without the modal knowing anything about it. */
export default interface OnboardingStepProps {
    account: AccountDTO;
    /** Which view the organization step opens on; ignored by every other step. */
    initialView?: 'choice' | 'create';
    /** Lets a step show the modal's loading overlay. The overlay has to be
     * rendered outside the `<Modal>` (see `OnboardingModal`), so a step
     * can't render it itself. */
    onBusyChange: (isBusy: boolean) => void;
    /** Closes the modal. Only dismissible steps are ever shown a way to call this. */
    onClose: () => void;
    onLogout: () => void;
    /** Tells the Portal this step may now be satisfied, so it re-reads the
     * account and moves on to the next step. */
    onStepComplete: () => Promise<void> | void;
}
