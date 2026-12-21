## :recycle: Current situation

_Describe the current situation. Link the related issue (e.g., `Closes #123`) and explain current problems. Be as descriptive as possible (e.g., including examples or code snippets)._

## :bulb: Proposed solution

_Describe the proposed solution and changes. Which apps or packages does it touch? How does it affect the internal structure (e.g., refactorings)?_

## :gear: Release Notes

_Summarize the changes from a user's point of view (agents, customers, or operators)._

_If operators need to act when upgrading, explain how: new or changed environment variables, database migrations, or mail provider setup changes. Mark breaking changes with the `breaking change` label._

## :lock: Security Fix

_Only for a pull request that fixes a vulnerability. Delete this section otherwise._

- **Advisory ID:** _GHSA or CVE number_
- **Affected workspaces:** _for example `apps/api` or `packages/utils`_
- **Patched versions:** _the dependency version, or the Mayday Command version, that contains the fix_
- **Shipping release:** _the release that will include this fix, such as `v0.3.1`_
- [ ] After merge, the Dependabot alert and the advisory show as fixed

## :heavy_plus_sign: Additional Information

_If applicable, provide additional context in this section._

### Testing

_Which tests were added? Which existing tests were adapted/changed? Which situations are covered, and what edge cases are missing?_

- [ ] `npm run format`
- [ ] `npm run lint`
- [ ] `npm run typecheck`
- [ ] `npm run test:unit`
- [ ] `npm run test:e2e`

### Reviewer Nudging

_Where should the reviewer start? What is a good entry point?_
