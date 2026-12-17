npm run test:unit

> mayday-command@0.1.0 test:unit
> turbo test:unit --filter=!@mayday-command/web

• turbo 2.11.16
• Packages in scope: @mayday-command/a11y-testing, @mayday-command/api, @mayday-command/docs, @mayday-command/eslint-config, @mayday-command/jest-config, @mayday-command/portal, @mayday-command/prettier-config, @mayday-command/typescript-config, @mayday-command/utils
• Running test:unit in 9 packages
• Remote caching disabled

@mayday-command/jest-config:build: cache hit, replaying logs 48e3f9df73263de7
@mayday-command/jest-config:build:
@mayday-command/jest-config:build: > @mayday-command/jest-config@0.0.0 build
@mayday-command/jest-config:build: > tsc
@mayday-command/jest-config:build:

@mayday-command/a11y-testing:test:unit: cache miss, executing 836932b867dc67e1
@mayday-command/utils:test:unit: cache miss, executing 0524281edf2e1b73
@mayday-command/a11y-testing:build: cache hit, replaying logs e5c46205e6082508
@mayday-command/a11y-testing:build:
@mayday-command/a11y-testing:build: > @mayday-command/a11y-testing@0.0.0 build
@mayday-command/a11y-testing:build: > tsc -b -v
@mayday-command/a11y-testing:build:
@mayday-command/a11y-testing:build: [2:05:08 AM] Projects in this build:
@mayday-command/a11y-testing:build: * tsconfig.json
@mayday-command/a11y-testing:build:
@mayday-command/a11y-testing:build: [2:05:08 AM] Project 'tsconfig.json' is up to date because newest input 'src/text-over-image.ts' is older than output 'tsconfig.tsbuildinfo'
@mayday-command/a11y-testing:build:

@mayday-command/utils:build: cache hit, replaying logs 0ed33cefa3536811
@mayday-command/utils:build:
@mayday-command/utils:build: > @mayday-command/utils@0.0.0 build
@mayday-command/utils:build: > tsc -b -v
@mayday-command/utils:build:
@mayday-command/utils:build: [2:05:08 AM] Projects in this build:
@mayday-command/utils:build: * tsconfig.json
@mayday-command/utils:build:
@mayday-command/utils:build: [2:05:08 AM] Project 'tsconfig.json' is up to date because newest input 'src/schema/AccountSecurity.schema.ts' is older than output 'tsconfig.tsbuildinfo'
@mayday-command/utils:build:

@mayday-command/portal:test:unit: cache miss, executing 5dc4ddcd4e17180f
@mayday-command/api:test:unit: cache miss, executing 9d337d4f390acb90
@mayday-command/a11y-testing:test:unit:
@mayday-command/a11y-testing:test:unit: > @mayday-command/a11y-testing@0.0.0 test:unit
@mayday-command/a11y-testing:test:unit: > jest --coverage --config jest.config.ts
@mayday-command/a11y-testing:test:unit:
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: > @mayday-command/portal@0.0.0 test:unit
@mayday-command/portal:test:unit: > jest --coverage --config jest.config.ts
@mayday-command/portal:test:unit:
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: > @mayday-command/utils@0.0.0 test:unit
@mayday-command/utils:test:unit: > jest --coverage --passWithNoTests --config jest.config.ts
@mayday-command/utils:test:unit:
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: > @mayday-command/api@0.0.0 test:unit
@mayday-command/api:test:unit: > jest --coverage --config jest.config.ts
@mayday-command/api:test:unit:

@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: Test Suites: 0 of 24 total
@mayday-command/utils:test:unit: Tests: 0 total
@mayday-command/utils:test:unit: Snapshots: 0 total
@mayday-command/utils:test:unit: Time: 0 s, estimated 7 s

@mayday-command/a11y-testing:test:unit:
@mayday-command/a11y-testing:test:unit: Test Suites: 0 of 8 total
@mayday-command/a11y-testing:test:unit: Tests: 0 total
@mayday-command/a11y-testing:test:unit: Snapshots: 0 total
@mayday-command/a11y-testing:test:unit: Time: 0 s, estimated 5 s

@mayday-command/utils:test:unit: RUNS tests/unit/schema/Register.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/MFACode.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/OrganizationDetails.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/shared/MediaUpload.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/shared/SocialPlatforms.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/shared/EntityName.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/ticket.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/EmailVerify.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/DepartmentCreate.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/tag.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/Login.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/shared/Password.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/ResetPassword.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/shared/Phone.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/constants/ticket.constants.test.ts
@mayday-command/a11y-testing:test:unit: RUNS tests/unit/known-wrappers.test.ts
@mayday-command/a11y-testing:test:unit: RUNS tests/unit/resolve-contrast.test.ts
@mayday-command/a11y-testing:test:unit: RUNS tests/unit/text-over-image.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/invitation/invitation.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/verification/verification.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/verification/verification.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/assets/assets.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/invitation/invitation.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/verification/verification.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/verification/verification.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/assets/assets.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/mfa/mfa.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/tag/tag.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/tag/tag.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/a11y-testing:test:unit: RUNS tests/unit/known-wrappers.test.ts
@mayday-command/a11y-testing:test:unit: RUNS tests/unit/resolve-contrast.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/invitation/invitation.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.service.test.ts
@mayday-command/api:test:unit: RUNS te PASS tests/unit/report.test.ts (19.738 s)test.ts
@mayday-command/a11y-testing:test:unit: assertAccessible
@mayday-command/a11y-testing:test:unit: ✓ names the page, each rule and every node of every violation (395 ms)
@mayday-command/a11y-testing:test:unit: ✓ shortens a very long piece of HTML (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ says when axe gave no impact (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ passes and returns what a person should review when axe could not decide (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ fails on a violation even when there is also something to review (52 ms)
@mayday-command/a11y-testing:test:unit: ✓ passes with nothing to say when the page is clean (3 ms)
@mayday-command/a11y-testing:test:unit:
@mayday-command/a11y-testing:test:unit: PASS tests/unit/contrast.test.ts (20.215 s)
@mayday-command/a11y-testing:test:unit: contrastRatio
@mayday-command/a11y-testing:test:unit: ✓ puts #000000 on #ffffff at 21:1 (29 ms)
@mayday-command/a11y-testing:test:unit: ✓ puts #ffffff on #ffffff at 1:1 (2 ms)
@mayday-command/a11y-testing:test:unit: ✓ puts #a1a1aa on #ffffff at 2.56:1 (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ puts #6e6e76 on #ffffff at 5.05:1 (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ puts #6e6e76 on #f4f4f5 at 4.6:1
@mayday-command/a11y-testing:test:unit: ✓ puts #ffcc00 on #000000 at 13.89:1 (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ gives the hero worst cases: white and yellow text over a white photo under a 70% black layer (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ is the same whichever colour is lighter (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ lays a see-through text colour over the background first (1 ms)
@mayday-command/a11y-testing:test:unit: parseColor
@mayday-command/a11y-testing:test:unit: ✓ reads six digit and three digit hex (114 ms)
@mayday-command/a11y-testing:test:unit: ✓ reads rgb() and rgba(), as a browser reports them (13 ms)
@mayday-command/a11y-testing:test:unit: ✓ rejects anything else, naming it (91 ms)
@mayday-command/a11y-testing:test:unit: isLargeText and requiredRatio
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/message-editor.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/details.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/department/details.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/tag/details.molecule.test.tsx
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/invitation/invitation.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/verification/verification.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/verification/verification.controller.test.ts
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/message-editor.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/details.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/department/details.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/tag/details.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/tag/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/department/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.view.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/department/members.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/reply.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS PASS tests/unit/resolve-contrast.test.ts (20.99 s)olecule.test.tsx
@mayday-command/a11y-testing:test:unit: resolveContrast
@mayday-command/a11y-testing:test:unit: ✓ settles text that is readable, and reports nothing (16 ms)
@mayday-command/a11y-testing:test:unit: ✓ reports text that is too faint, once, with its selector (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ leaves an element unresolved when no text can be found in it (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ settles an element whose text is all covered, since nobody can read it there (161 ms)
@mayday-command/a11y-testing:test:unit: ✓ leaves a node in a frame or shadow root unresolved without measuring it (1 ms)
@mayday-command/a11y-testing:test:unit: settleContrast
@mayday-command/a11y-testing:test:unit: ✓ returns the run as it was when axe left no color-contrast to decide (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ drops the color-contrast rule when every element settles, and keeps the other rules (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ keeps only the unresolved elements under the rule, and reports the faint text (1 ms)
@mayday-command/a11y-testing:test:unit:
@mayday-command/a11y-testing:test:unit: PASS tests/unit/known-wrappers.test.ts (21.028 s)
@mayday-command/a11y-testing:test:unit: settleKnownWrappers
@mayday-command/a11y-testing:test:unit: ✓ settles a tabs wrapper named like the tab list inside it (10 ms)
@mayday-command/a11y-testing:test:unit: ✓ settles an accordion wrapper holding its button (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ settles a select wrapper labelled like the list box inside it (237 ms)
@mayday-command/a11y-testing:test:unit: ✓ settles a select list ID repeated on its wrapper (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ keeps a name with no real element of the same name inside (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ keeps a name on a wrapper with a role (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ keeps a name on an element that is not a div (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ keeps a name on a div that is not a HeroUI wrapper
@mayday-command/a11y-testing:test:unit: ✓ keeps a real element with a role HeroUI does not copy a name for
@mayday-command/a11y-testing:test:unit: ✓ keeps a list wrapper labelled differently from its list box (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ keeps a repeated ID on three elements sharing the ID (1 ms)
@mayday-command/a11y-testing:test:unit: ✓ keeps a repeated ID on two elements where neither is a list box
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/invitation/invitation.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/verification/verification.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/verification/verification.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/assets/assets.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/mfa/mfa.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/tag/tag.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/tag/tag.service.test.ts
@mayday-command/api:test:unit: RUNS te PASS tests/unit/text-over-image.test.ts (22.705 s)
@mayday-command/a11y-testing:test:unit: unpackColor
@mayday-command/a11y-testing:test:unit: ✓ turns one number back into its three channels (165 ms)
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: PASS tests/unit/schema/EmailVerify.schema.test.ts (23.239 s)
@mayday-command/utils:test:unit: emailVerifySchema
@mayday-command/utils:test:unit: ✓ accepts a complete form (32 ms)
@mayday-command/utils:test:unit: ✓ rejects five digits (57 ms)
@mayday-command/utils:test:unit: ✓ rejects seven digits (2 ms)
@mayday-command/utils:test:unit: ✓ rejects letters (1 ms)
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/Register.schema.test.ts (23.584 s)
@mayday-command/utils:test:unit: registerSchema
@mayday-command/utils:test:unit: ✓ accepts a complete form (55 ms)
@mayday-command/utils:test:unit: ✓ rejects a malformed email (4 ms)
@mayday-command/utils:test:unit: ✓ rejects an empty first name
@mayday-command/utils:test:unit: ✓ rejects an empty last name
@mayday-command/utils:test:unit: ✓ rejects a weak password (1 ms)
@mayday-command/utils:test:unit: ✓ rejects an empty confirmation (2 ms)
@mayday-command/utils:test:unit: ✓ rejects a confirmation that differs (1 ms)
@mayday-command/utils:test:unit: ✓ lowercases the email (121 ms)
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/ticket.schema.test.ts (23.524 s)
@mayday-command/utils:test:unit: ticketCreateSchema
@mayday-command/utils:test:unit: ✓ accepts a complete form, trimming the text and allowing no department (80 ms)
@mayday-command/utils:test:unit: ✓ rejects missing fields (2 ms)
@mayday-command/utils:test:unit: ✓ rejects a priority or type that does not exist (1 ms)
@mayday-command/utils:test:unit: ✓ accepts the requester, assignee and tags that staff send (2 ms)
@mayday-command/utils:test:unit: ticketMessageSchema
@mayday-command/utils:test:unit: ✓ accepts a message, trimming it, with or without the internal flag (30 ms)
@mayday-command/utils:test:unit: ✓ rejects an empty message (1 ms)
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/tag.schema.test.ts (23.412 s)
@mayday-command/utils:test:unit: tagSchema
@mayday-command/utils:test:unit: ✓ accepts a complete form, trimming both fields (64 ms)
@mayday-command/utils:test:unit: ✓ rejects blank fields (2 ms)
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/shared/Phone.schema.test.ts (23.509 s)
@mayday-command/utils:test:unit: isValidPhoneNumber
@mayday-command/utils:test:unit: ✓ accepts "(202) 555-0123" by default (39 ms)
@mayday-command/utils:test:unit: ✓ accepts "202-555-0123" by default (1 ms)
@mayday-command/utils:test:unit: ✓ accepts "202.555.0123" by default (1 ms)
@mayday-command/utils:test:unit: ✓ accepts " 2025550123 " by default
@mayday-command/utils:test:unit: ✓ accepts "1 202 555 0123" by default (1 ms)
@mayday-command/utils:test:unit: ✓ accepts "+44 20 7946 0958" by default
@mayday-command/utils:test:unit: ✓ rejects letters (1 ms)
@mayday-command/utils:test:unit: ✓ rejects too few digits
@mayday-command/utils:test:unit: ✓ rejects 11 digits not starting with 1 (1 ms)
@mayday-command/utils:test:unit: ✓ rejects a short international number
@mayday-command/utils:test:unit: ✓ rejects a long international number (1 ms)
@mayday-command/utils:test:unit: ✓ rejects an international number starting with 0
@mayday-command/utils:test:unit: ✓ expects 10 digits for the country "CA"
@mayday-command/utils:test:unit: ✓ expects 10 digits for the country "can"
@mayday-command/utils:test:unit: ✓ expects 10 digits for the country "usa"
@mayday-command/utils:test:unit: ✓ expects 10 digits for the country "" (1 ms)
@mayday-command/utils:test:unit: ✓ treats a missing country as North American (42 ms)
@mayday-command/utils:test:unit: ✓ allows 7 to 15 digits elsewhere: 5550123
@mayday-command/utils:test:unit: ✓ allows 7 to 15 digits elsewhere: 123456789012345
@mayday-command/utils:test:unit: ✓ allows 7 to 15 digits elsewhere: 555012 (1 ms)
@mayday-command/utils:test:unit: ✓ allows 7 to 15 digits elsewhere: 1234567890123456
@mayday-command/utils:test:unit: phoneNumberSchema
@mayday-command/utils:test:unit: ✓ accepts a valid number (6 ms)
@mayday-command/utils:test:unit: ✓ explains what to enter when it rejects one (2 ms)
@mayday-command/utils:test:unit: ✓ applies the country given
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/Login.schema.test.ts (23.597 s)
@mayday-command/utils:test:unit: loginSchema
@mayday-command/utils:test:unit: ✓ accepts a complete form (46 ms)
@mayday-command/utils:test:unit: ✓ rejects a malformed email (2 ms)
@mayday-command/utils:test:unit: ✓ rejects an empty password (1 ms)
@mayday-command/utils:test:unit: ✓ lowercases the email (1 ms)
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/shared/EntityName.schema.test.ts (23.545 s)
@mayday-command/utils:test:unit: entityNameSchema
@mayday-command/utils:test:unit: ✓ accepts "Abc" (54 ms)
@mayday-command/utils:test:unit: ✓ accepts "Acme 24" (1 ms)
@mayday-command/utils:test:unit: ✓ accepts "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" (40 ms)
@mayday-command/utils:test:unit: ✓ rejects "Ab" (2 ms)
@mayday-command/utils:test:unit: ✓ rejects "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa" (1 ms)
@mayday-command/utils:test:unit: ✓ rejects "Acme & Co"
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/constants/ticket.constants.test.ts (23.564 s)
@mayday-command/utils:test:unit: ticket constants
@mayday-command/utils:test:unit: ✓ spells the ticket list filter values the API and the portal agree on (8 ms)
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/OrganizationDetails.schema.test.ts (23.836 s)
@mayday-command/utils:test:unit: organizationDetailsSchema
@mayday-command/utils:test:unit: ✓ accepts a complete form (66 ms)
@mayday-command/utils:test:unit: ✓ rejects an empty name (4 ms)
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/shared/ZodErrorFormatter.test.ts
@mayday-command/utils:test:unit: flattenZodError
@mayday-command/utils:test:unit: ✓ keys nested messages by their dot-joined path (6 ms)
@mayday-command/utils:test:unit: ✓ keeps only the first message for a field (3 ms)
@mayday-command/utils:test:unit: ✓ leaves out errors that belong to no field
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/AccountSecurity.schema.test.ts
@mayday-command/utils:test:unit: accountSecuritySchema
@mayday-command/utils:test:unit: ✓ accepts a complete form (3 ms)
@mayday-command/utils:test:unit: ✓ rejects a missing current password (1 ms)
@mayday-command/utils:test:unit: ✓ rejects a weak new password (1 ms)
@mayday-command/utils:test:unit: ✓ rejects an empty confirmation (1 ms)
@mayday-command/utils:test:unit: ✓ rejects a confirmation that differs
@mayday-command/utils:test:unit: ✓ rejects reusing the current password
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/shared/MediaUpload.schema.test.ts (24.008 s)
@mayday-command/utils:test:unit: mediaUploadSchema
@mayday-command/utils:test:unit: ✓ accepts an image of exactly 5MB (48 ms)
@mayday-command/utils:test:unit: ✓ rejects something that is not a file (24 ms)
@mayday-command/utils:test:unit: ✓ rejects a file that is not an image (1 ms)
@mayday-command/utils:test:unit: ✓ rejects an image over 5MB (1 ms)
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/shared/SocialPlatforms.schema.test.ts (23.83 s)
@mayday-command/utils:test:unit: dribbble links
@mayday-command/utils:test:unit: ✓ accepts its own example, a query string, and a blank field (56 ms)
@mayday-command/utils:test:unit: ✓ rejects http, naming the format (2 ms)
@mayday-command/utils:test:unit: ✓ rejects a trailing slash, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ rejects another site, naming the format (34 ms)
@mayday-command/utils:test:unit: ✓ exposes its pattern
@mayday-command/utils:test:unit: facebook links
@mayday-command/utils:test:unit: ✓ accepts its own example, a query string, and a blank field (1 ms)
@mayday-command/utils:test:unit: ✓ rejects http, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ rejects a trailing slash, naming the format (2 ms)
@mayday-command/utils:test:unit: ✓ rejects another site, naming the format
@mayday-command/utils:test:unit: ✓ exposes its pattern
@mayday-command/utils:test:unit: github links
@mayday-command/utils:test:unit: ✓ accepts its own example, a query string, and a blank field (3 ms)
@mayday-command/utils:test:unit: ✓ rejects http, naming the format (2 ms)
@mayday-command/utils:test:unit: ✓ rejects a trailing slash, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ rejects another site, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ exposes its pattern
@mayday-command/utils:test:unit: instagram links
@mayday-command/utils:test:unit: ✓ accepts its own example, a query string, and a blank field (1 ms)
@mayday-command/utils:test:unit: ✓ rejects http, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ rejects a trailing slash, naming the format
@mayday-command/utils:test:unit: ✓ rejects another site, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ exposes its pattern
@mayday-command/utils:test:unit: linkedin links
@mayday-command/utils:test:unit: ✓ accepts its own example, a query string, and a blank field (1 ms)
@mayday-command/utils:test:unit: ✓ rejects http, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ rejects a trailing slash, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ rejects another site, naming the format
@mayday-command/utils:test:unit: ✓ exposes its pattern
@mayday-command/utils:test:unit: pinterest links
@mayday-command/utils:test:unit: ✓ accepts its own example, a query string, and a blank field (1 ms)
@mayday-command/utils:test:unit: ✓ rejects http, naming the format (43 ms)
@mayday-command/utils:test:unit: ✓ rejects a trailing slash, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ rejects another site, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ exposes its pattern
@mayday-command/utils:test:unit: snapchat links
@mayday-command/utils:test:unit: ✓ accepts its own example, a query string, and a blank field (3 ms)
@mayday-command/utils:test:unit: ✓ rejects http, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ rejects a trailing slash, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ rejects another site, naming the format
@mayday-command/utils:test:unit: ✓ exposes its pattern (1 ms)
@mayday-command/utils:test:unit: tiktok links
@mayday-command/utils:test:unit: ✓ accepts its own example, a query string, and a blank field (1 ms)
@mayday-command/utils:test:unit: ✓ rejects http, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ rejects a trailing slash, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ rejects another site, naming the format
@mayday-command/utils:test:unit: ✓ exposes its pattern
@mayday-command/utils:test:unit: twitch links
@mayday-command/utils:test:unit: ✓ accepts its own example, a query string, and a blank field (5 ms)
@mayday-command/utils:test:unit: ✓ rejects http, naming the format
@mayday-command/utils:test:unit: ✓ rejects a trailing slash, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ rejects another site, naming the format
@mayday-command/utils:test:unit: ✓ exposes its pattern (1 ms)
@mayday-command/utils:test:unit: twitter links
@mayday-command/utils:test:unit: ✓ accepts its own example, a query string, and a blank field (1 ms)
@mayday-command/utils:test:unit: ✓ rejects http, naming the format
@mayday-command/utils:test:unit: ✓ rejects a trailing slash, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ rejects another site, naming the format
@mayday-command/utils:test:unit: ✓ exposes its pattern (1 ms)
@mayday-command/utils:test:unit: youtube links
@mayday-command/utils:test:unit: ✓ accepts its own example, a query string, and a blank field (1 ms)
@mayday-command/utils:test:unit: ✓ rejects http, naming the format
@mayday-command/utils:test:unit: ✓ rejects a trailing slash, naming the format (1 ms)
@mayday-command/utils:test:unit: ✓ rejects another site, naming the format
@mayday-command/utils:test:unit: ✓ exposes its pattern (1 ms)
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/AccountDetails.schema.test.ts
@mayday-command/utils:test:unit: accountDetailsSchema
@mayday-command/utils:test:unit: ✓ accepts a complete form (2 ms)
@mayday-command/utils:test:unit: ✓ rejects an empty first name (3 ms)
@mayday-command/utils:test:unit: ✓ rejects an empty last name
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/helpers/isVerified.test.ts
@mayday-command/utils:test:unit: isVerified
@mayday-command/utils:test:unit: ✓ is true when the record for the type is verified (2 ms)
@mayday-command/utils:test:unit: ✓ is false with no account
@mayday-command/utils:test:unit: ✓ is false with a null account
@mayday-command/utils:test:unit: ✓ is false with no verifications
@mayday-command/utils:test:unit: ✓ is false with null verifications
@mayday-command/utils:test:unit: ✓ is false with no record for the type
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/OrganizationCreate.schema.test.ts
@mayday-command/utils:test:unit: organizationCreateSchema
@mayday-command/utils:test:unit: ✓ accepts a complete form (2 ms)
@mayday-command/utils:test:unit: ✓ rejects a short name (1 ms)
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/ResetPassword.schema.test.ts (23.754 s)
@mayday-command/utils:test:unit: resetPasswordSchema
@mayday-command/utils:test:unit: ✓ accepts a complete form (50 ms)
@mayday-command/utils:test:unit: ✓ rejects a weak password (29 ms)
@mayday-command/utils:test:unit: ✓ rejects an empty confirmation (1 ms)
@mayday-command/utils:test:unit: ✓ rejects a confirmation that differs (1 ms)
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/MFACode.schema.test.ts (24.067 s)
@mayday-command/utils:test:unit: mfaCodeSchema
@mayday-command/utils:test:unit: ✓ accepts a complete form (69 ms)
@mayday-command/utils:test:unit: ✓ rejects five digits (2 ms)
@mayday-command/utils:test:unit: ✓ rejects seven digits (1 ms)
@mayday-command/utils:test:unit: ✓ rejects letters
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: PASS tests/unit/schema/DepartmentCreate.schema.test.ts (23.839 s)
@mayday-command/utils:test:unit: departmentCreateSchema
@mayday-command/utils:test:unit: ✓ accepts a complete form, trimming both fields (37 ms)
@mayday-command/utils:test:unit: ✓ rejects blank fields (22 ms)
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit:
@mayday-command/utils:test:unit: RUNS tests/unit/schema/AccountAccess.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/DepartmentCreate.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/ForgotPassword.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/OrganizationMembers.schema.test.ts
@mayday-command/utils:test:unit: RUNS tests/unit/schema/shared/Password.schema.test.ts
---------------------|---------|----------|---------|---------|-------------------
@mayday-command/a11y-testing:test:unit: File | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
@mayday-command/a11y-testing:test PASS tests/unit/schema/shared/Password.schema.test.ts (23.854 s)---|-------------------
@mayday-command/utils:test:unit: passwordSchema
@mayday-command/utils:test:unit: ✓ accepts Sup3rSecure! (26 ms)
@mayday-command/utils:test:unit: ✓ accepts Aa1!aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
@mayday-command/utils:test:unit: ✓ rejects 11 characters (1 ms)
@mayday-command/utils:test:unit: ✓ rejects 61 characters (1 ms)
@mayday-command/utils:test:unit: ✓ rejects no uppercase letter
@mayday-command/utils:test:unit: ✓ rejects no lowercase letter
@mayday-command/utils:test:unit: ✓ rejects no number (1 ms)
@mayday-command/utils:test:unit: ✓ rejects no special character
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/message-editor.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/details.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/department/details.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/tag/details.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/tag/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/department/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.view.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/department/members.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/reply.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/attachment-picker.molecule.test.tsx
@mayday-command/portal:test:unit: PASS tests/unit/schema/OrganizationMembers.schema.test.ts
@mayday-command/utils:test:unit: organizationMembersSchema
@mayday-command/utils:test:unit: ✓ accepts the organization:admin role (4 ms)
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.controller.test.ts
@mayday-command/api:test:unit: R ✓ accepts nullcount/account.service.test.ts
@mayday-command/utils:test:unit: ✓ rejects the organization role organization:admin (20 ms)
@mayday-command/utils:test:unit: ✓ rejects the organization role organization:member (1 ms)
@mayday-command/utils:test:unit: ✓ rejects an unknown role (1 ms)
@mayday-command/utils:test:unit:
--------------------------------|---------|----------|---------|---------|-------------------
@mayday-command/utils:test:unit: File | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
@mayday-command/utils:test:unit: --------------------------------|---------|----------|---------|---------|-------------------
@mayday-command/utils:test:unit: All files | 100 | 100 | 100 | 100 |  
@mayday-command/utils:test:unit: helpers | 100 | 100 | 100 | 100 |  
@mayday-command/utils:test:unit: isVerified.ts | 100 | 100 | 100 | 100 |  
@mayday-command/utils:test:unit: schema | 100 | 100 | 100 | 100 |  
@mayday-command/utils:test:unit: AccountAccess.schema.ts | 100 | 100 | 100 | 100 |  
@mayday-command/utils:test:unit: AccountDetails.schema.ts | 100 | 100 | 100 | 100 |  
@mayday-command/utils:test:unit: AccountSecurity.schema.ts | 100 | 100 | 100 | 100 |  
@mayday-command/utils:test:unit: DepartmentCreate.schema.ts | 100 | 100 | 100 | 100 |  
@mayday-command/utils:test:unit: DepartmentUpdate.schema.ts | 100 | 100 | 100 | 100 |  
@mayday-command/utils:test:unit: EmailVerify.schema.ts | 100 | 100 | 100 | 100 |  
@mayday-command/utils:test:unit: ForgotPassword.schema.ts | 100 | 100 | 100 | 100 |  
@mayday-command/utils:test:unit: Login.schema.ts | 100 | 100 | 100 | 100 |  
@mayday-command/utils:test:unit: MFACode.schema.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/invitation/invitation.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/verification/verification.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/verification/verification.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/assets/assets.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/mfa/mfa.service.test.ts
@mayday-command/api:test:unit: RU PASS tests/unit/components/molecules/ticket-attachments.molecule.test.tsx (16.008 s)
@mayday-command/portal:test:unit: TicketAttachments
@mayday-command/portal:test:unit: ✓ says when there are none (265 ms)
@mayday-command/portal:test:unit: ✓ lists every file with its size, who added it, and when, marking those on internal notes (1050 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/admin/tags/index.test.tsx (16.269 s)
@mayday-command/portal:test:unit: AdminTagsPage
@mayday-command/portal:test:unit: ✓ requests the tags and shows each in a table row (1326 ms)
@mayday-command/portal:test:unit: ✓ links to the create form, even before the tags arrive (38 ms)
@mayday-command/portal:test:unit: ✓ says it is loading until the answer arrives (30 ms)
@mayday-command/portal:test:unit: ✓ says when there are no tags (49 ms)
@mayday-command/portal:test:unit: ✓ shows an error, and no empty message, when the load fails (76 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/admin/departments/index.test.tsx (16.536 s)
@mayday-command/portal:test:unit: AdminDepartmentsPage
@mayday-command/portal:test:unit: ✓ requests the departments and shows each in a table row (1324 ms)
@mayday-command/portal:test:unit: ✓ links to the create form, even before the departments arrive (39 ms)
@mayday-command/portal:test:unit: ✓ says it is loading until the answer arrives (23 ms)
@mayday-command/portal:test:unit: ✓ says when there are no departments (68 ms)
@mayday-command/portal:test:unit: ✓ shows an error, and no empty message, when the load fails (71 ms)
@mayday-command/portal:test:unit: ✓ shows an error, and no empty message, when the load fails (15 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/attachment-picker.molecule.test.tsx (16.84 s)
@mayday-command/portal:test:unit: AttachmentPicker
@mayday-command/portal:test:unit: ✓ accumulates files and lets one be removed (1362 ms)
@mayday-command/portal:test:unit: ✓ refuses a file that is too big or the wrong type, and keeps the rest (54 ms)
@mayday-command/portal:test:unit: ✓ refuses files past the count limit, then clears the message on the next good choice (349 ms)
@mayday-command/portal:test:unit: ✓ handles a change with no files (53 ms)
@mayday-command/portal:test:unit: ✓ opens the file chooser from the Browse button (104 ms)
@mayday-command/portal:test:unit: dropping files
@mayday-command/portal:test:unit: ✓ says files can be dropped, and adds the ones dropped (88 ms)
@mayday-command/portal:test:unit: ✓ applies the same limits to dropped files (67 ms)
@mayday-command/portal:test:unit: ✓ highlights the box while files are over it (210 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/ticket/reply.molecule.test.tsx (17.475 s)
@mayday-command/portal:test:unit: TicketReplyForm
@mayday-command/portal:test:unit: ✓ refuses an empty reply, then clears the message as it is typed (990 ms)
@mayday-command/portal:test:unit: ✓ sends the reply with its files, empties the box and tells the parent (328 ms)
@mayday-command/portal:test:unit: ✓ does not offer internal notes to a customer (67 ms)
@mayday-command/portal:test:unit: ✓ lets staff send an internal note (506 ms)
@mayday-command/portal:test:unit: ✓ shows the API error and keeps the text (205 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/department/members.molecule.test.tsx (18.285 s)
@mayday-command/portal:test:unit: DepartmentMembersForm
@mayday-command/portal:test:unit: ✓ lists the members, or says there are none (1233 ms)
@mayday-command/portal:test:unit: ✓ searches active platform staff, leaving out members, and adds one (844 ms)
@mayday-command/portal:test:unit: ✓ says when a search finds nobody (210 ms)
@mayday-command/portal:test:unit: ✓ removes a member only after confirming (612 ms)
@mayday-command/portal:test:unit: ✓ shows the API's message when a request fails, changing nothing (1010 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/organisms/ticket.view.test.tsx (18.745 s)
@mayday-command/portal:test:unit: TicketView
@mayday-command/portal:test:unit: ✓ shows the conversation in time order, with notes, attachments and changes (1796 ms)
@mayday-command/portal:test:unit: ✓ shows the details panel, and swaps in the ticket it saves (497 ms)
@mayday-command/portal:test:unit: ✓ counts the attachments on a message (183 ms)
@mayday-command/portal:test:unit: ✓ names the tabs, counting the files on the Attachments one (230 ms)
@mayday-command/portal:test:unit: ✓ puts the conversation and reply box in the Details panel (245 ms)
@mayday-command/portal:test:unit: ✓ puts the file list in the Attachments panel (382 ms)
@mayday-command/portal:test:unit: ✓ shows the reply form, and reloads the ticket when a reply is sent (200 ms)
@mayday-command/portal:test:unit: ✓ replaces the reply form with a note when the ticket is locked (182 ms)
@mayday-command/portal:test:unit: ✓ shows the API error (30 ms)
@mayday-command/portal:test:unit: ✓ waits for an ID, then loads when it arrives (207 ms)
@mayday-command/portal:test:unit: ✓ leaves out the reply box when a customer’s organization is deactivated (206 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/department/create.molecule.test.tsx (19.114 s)
@mayday-command/portal:test:unit: DepartmentCreateForm
@mayday-command/portal:test:unit: ✓ creates the department and returns to the list (1584 ms)
@mayday-command/portal:test:unit: ✓ asks for both fields and sends nothing when they are blank (784 ms)
@mayday-command/portal:test:unit: ✓ reports a taken code on the field, and lets a new code be sent (751 ms)
@mayday-command/portal:test:unit: ✓ shows the API's message for any other failure (476 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/tag/create.molecule.test.tsx (19.103 s)
@mayday-command/portal:test:unit: TagCreateForm
@mayday-command/portal:test:unit: ✓ fills the slug in from the label until the slug is typed in (1693 ms)
@mayday-command/portal:test:unit: ✓ creates the tag and returns to the list (416 ms)
@mayday-command/portal:test:unit: ✓ asks for both fields and sends nothing when they are blank (715 ms)
@mayday-command/portal:test:unit: ✓ reports a taken slug on the field, keeping the message until the slug changes (749 ms)
@mayday-command/portal:test:unit: ✓ shows the API's message for any other failure (357 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/tag/details.molecule.test.tsx (19.777 s)
@mayday-command/portal:test:unit: TagDetailsForm
@mayday-command/portal:test:unit: ✓ saves both fields, leaving the slug alone when only the label changes (1703 ms)
@mayday-command/portal:test:unit: ✓ sends nothing while a field is blank (471 ms)
@mayday-command/portal:test:unit: ✓ shows why a save failed (342 ms)
@mayday-command/portal:test:unit: ✓ shows why a save failed (235 ms)
@mayday-command/portal:test:unit: ✓ says how many tickets lose the tag before deleting (4) (272 ms)
@mayday-command/portal:test:unit: ✓ says how many tickets lose the tag before deleting (1) (195 ms)
@mayday-command/portal:test:unit: ✓ says how many tickets lose the tag before deleting (undefined) (173 ms)
@mayday-command/portal:test:unit: ✓ deletes only after confirming, then returns to the list (498 ms)
@mayday-command/portal:test:unit: ✓ stays on the page when the delete fails (384 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/department/details.molecule.test.tsx (20.201 s)
@mayday-command/portal:test:unit: DepartmentDetailsForm
@mayday-command/portal:test:unit: ✓ saves the changed fields and says so, until something changes again (1981 ms)
@mayday-command/portal:test:unit: ✓ sends nothing while a field is blank, even after confirming a deactivation (1311 ms)
@mayday-command/portal:test:unit: ✓ asks before deactivating (487 ms)
@mayday-command/portal:test:unit: ✓ stays active when the deactivation is cancelled (410 ms)
@mayday-command/portal:test:unit: ✓ reactivates without asking (516 ms)
@mayday-command/portal:test:unit: ✓ reports a taken code on the field (199 ms)
@mayday-command/portal:test:unit: ✓ shows the API's message for any other failure (251 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/ticket/details.molecule.test.tsx (20.723 s)
@mayday-command/portal:test:unit: TicketDetailsForm
@mayday-command/portal:test:unit: as a customer
@mayday-command/portal:test:unit: ✓ shows the details, and loads nothing (1040 ms)
@mayday-command/portal:test:unit: ✓ shows the department and assignee by name (88 ms)
@mayday-command/portal:test:unit: ✓ changes the priority (229 ms)
@mayday-command/portal:test:unit: ✓ ignores choosing the same priority again, or select-all (84 ms)
@mayday-command/portal:test:unit: ✓ closes an open ticket (222 ms)
@mayday-command/portal:test:unit: ✓ reopens a closed ticket (182 ms)
@mayday-command/portal:test:unit: ✓ reopens a resolved ticket (148 ms)
@mayday-command/portal:test:unit: ✓ can do nothing to a locked ticket (39 ms)
@mayday-command/portal:test:unit: ✓ shows the API error (247 ms)
@mayday-command/portal:test:unit: as staff
@mayday-command/portal:test:unit: ✓ loads departments, tags and assignees, and offers active departments only (1310 ms)
@mayday-command/portal:test:unit: ✓ saves a changed Status (112 ms)
@mayday-command/portal:test:unit: ✓ saves a changed Priority (142 ms)
@mayday-command/portal:test:unit: ✓ saves a changed Type (147 ms)
@mayday-command/portal:test:unit: ✓ saves a department, and clears it with None (623 ms)
@mayday-command/portal:test:unit: ✓ offers Assign to me without a department, and saves the assignee (183 ms)
@mayday-command/portal:test:unit: ✓ offers the current assignee even when they are not in the list (137 ms)
@mayday-command/portal:test:unit: ✓ does not add an assignee twice, and reloads assignees when the department changes (441 ms)
@mayday-command/portal:test:unit: ✓ saves the whole set of tags, or none for select-all (781 ms)
@mayday-command/portal:test:unit: ✓ keeps going when the lists fail to load (92 ms)
@mayday-command/portal:test:unit: in a deactivated organization
@mayday-command/portal:test:unit: ✓ offers a customer nothing to change on a ticket that is open (13 ms)
@mayday-command/portal:test:unit: ✓ offers a customer nothing to change on a ticket that is resolved (38 ms)
@mayday-command/portal:test:unit: ✓ still lets staff change it (63 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:uni PASS tests/unit/utils/guards/RolesGuard.guard.test.ts (35.088 s)
@mayday-command/api:test:unit: RolesGuard
@mayday-command/api:test:unit: ✓ lets a route with no requirement through (10 ms)
@mayday-command/api:test:unit: ✓ refuses a request with no signed-in account (25 ms)
@mayday-command/api:test:unit: ✓ lets an account through when its role is the route's role (1 ms)
@mayday-command/api:test:unit: ✓ lets an account through when its role is any of the listed roles (109 ms)
@mayday-command/api:test:unit: ✓ refuses an account with a different role (2 ms)
@mayday-command/api:test:unit: ✓ refuses an account with no platform role and no membership (1 ms)
@mayday-command/api:test:unit: ✓ lets a member of any organization through a route that names none (3 ms)
@mayday-command/api:test:unit: on a route for one organization
@mayday-command/api:test:unit: ✓ asks only for the role held in that organization (9 ms)
@mayday-command/api:test:unit: ✓ refuses an account without that role there, whatever it holds elsewhere (1 ms)
@mayday-command/api:test:unit: ✓ lets a platform role through without checking membership (2 ms)
@mayday-command/api:test:unit: ✓ refuses a customer when the route has no organization ID (1 ms)
@mayday-command/api:test:unit: a deactivated organization
@mayday-command/api:test:unit: ✓ can still be read (1 ms)
@mayday-command/api:test:unit: ✓ refuses its own admin a DELETE (1 ms)
@mayday-command/api:test:unit: ✓ refuses its own admin a PATCH (1 ms)
@mayday-command/api:test:unit: ✓ refuses its own admin a POST (1 ms)
@mayday-command/api:test:unit: ✓ can still be changed by a platform admin (1 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/ticket/ticket-notification.service.test.ts (34.957 s)
@mayday-command/api:test:unit: TicketNotificationService
@mayday-command/api:test:unit: created
@mayday-command/api:test:unit: ✓ sends the requester a receipt, and nothing else when nobody is assigned (765 ms)
@mayday-command/api:test:unit: ✓ names the staff member in the receipt, and alerts the assignee, when staff open it assigned (31 ms)
@mayday-command/api:test:unit: ✓ does not alert a creator who assigned the ticket to themselves (15 ms)
@mayday-command/api:test:unit: ✓ sends nothing to a deactivated requester or assignee (5 ms)
@mayday-command/api:test:unit: assigned
@mayday-command/api:test:unit: ✓ alerts the new assignee (26 ms)
@mayday-command/api:test:unit: ✓ sends nothing when they assigned it to themselves (4 ms)
@mayday-command/api:test:unit: ✓ sends nothing when the ticket was unassigned (14 ms)
@mayday-command/api:test:unit: replied
@mayday-command/api:test:unit: ✓ tells the requester about a staff reply (5 ms)
@mayday-command/api:test:unit: ✓ alerts the assignee about a customer reply (5 ms)
@mayday-command/api:test:unit: ✓ treats an account with no role as a customer (5 ms)
@mayday-command/api:test:unit: ✓ sends nothing for a customer reply on an unassigned ticket (30 ms)
@mayday-command/api:test:unit: ✓ emails nobody about an internal note, from staff or anyone else (3 ms)
@mayday-command/api:test:unit: ✓ sends nothing when the requester is the staff author, or is deactivated (19 ms)
@mayday-command/api:test:unit: statusChanged
@mayday-command/api:test:unit: ✓ tells the requester staff moved it to closed (4 ms)
@mayday-command/api:test:unit: ✓ tells the requester staff moved it to resolved (4 ms)
@mayday-command/api:test:unit: ✓ marks the email automatic when the timer sweep closed the ticket (17 ms)
@mayday-command/api:test:unit: ✓ sends nothing for blocked (4 ms)
@mayday-command/api:test:unit: ✓ sends nothing for locked (18 ms)
@mayday-command/api:test:unit: ✓ sends nothing for open (4 ms)
@mayday-command/api:test:unit: ✓ sends nothing for pending (3 ms)
@mayday-command/api:test:unit: ✓ sends nothing for testing (15 ms)
@mayday-command/api:test:unit: ✓ sends nothing when the requester closed their own ticket, or is deactivated (32 ms)
@mayday-command/api:test:unit: a requester who can no longer see the ticket
@mayday-command/api:test:unit: ✓ is sent no receipt, reply or status email (53 ms)
@mayday-command/api:test:unit: when the queue fails
@mayday-command/api:test:unit: ✓ logs the failure and carries on, so the saved change is not undone (47 ms)
@mayday-command/api:test:unit: ✓ logs a failure that is not an Error too (4 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/pages/404.test.tsx (5.539 s)
@mayday-command/portal:test:unit: NotFoundPage
@mayday-command/portal:test:unit: ✓ renders the public template (218 ms)
@mayday-command/portal:test:unit: ✓ renders the Page Not Found heading (305 ms)
@mayday-command/portal:test:unit: ✓ sends the visitor back to the dashboard (61 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/login.molecule.test.tsx
@mayday-command/portal:test:unit: LoginForm
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders the email and password inputs (161 ms)
@mayday-command/portal:test:unit: ✓ renders the submit button (285 ms)
@mayday-command/portal:test:unit: ✓ does not render any alert by default (34 ms)
@mayday-command/portal:test:unit: ✓ renders the EyeFilledIcon when password is hidden (32 ms)
@mayday-command/portal:test:unit: ✓ says whether the password is shown, through the button's pressed state (88 ms)
@mayday-command/portal:test:unit: togglePasswordVisibility
@mayday-command/portal:test:unit: ✓ toggles to EyeSlashFilledIcon when password visibility is toggled on (74 ms)
@mayday-command/portal:test:unit: ✓ toggles back to EyeFilledIcon when password visibility is toggled off (93 ms)
@mayday-command/portal:test:unit: submitLogin
@mayday-command/portal:test:unit: ✓ calls onFormSubmit when the form is submitted (81 ms)
@mayday-command/portal:test:unit: ✓ sends the email lowercased however it was typed (46 ms)
@mayday-command/portal:test:unit: ✓ calls onLoginSuccess and leaves the spinner up on success (45 ms)
@mayday-command/portal:test:unit: ✓ hands a second-factor challenge to the page instead of treating it as a login (56 ms)
@mayday-command/portal:test:unit: ✓ still treats a plain session response as a login (37 ms)
@mayday-command/portal:test:unit: ✓ does not fail when a challenge arrives and the page gave no handler for it (68 ms)
@mayday-command/portal:test:unit: ✓ shows the error alert and calls onFormResponseReceived on failure (50 ms)
@mayday-command/portal:test:unit: ✓ shows a fallback error alert on a network failure with no HTTP response (82 ms)
@mayday-command/portal:test:unit: ✓ shows the default error alert when the rejection carries no response or message (58 ms)
@mayday-command/portal:test:unit: ✓ shows validation errors and skips the API call when the form data is missing those fields (86 ms)
@mayday-command/portal:test:unit: lockout countdown
@mayday-command/portal:test:unit: ✓ shows the lockout message and holds the button with the time left (122 ms)
@mayday-command/portal:test:unit: ✓ counts down each second (124 ms)
@mayday-command/portal:test:unit: ✓ frees the form and clears the message when the lockout ends (144 ms)
@mayday-command/portal:test:unit: ✓ does not hold the form for an ordinary wrong password (80 ms)
@mayday-command/portal:test:unit: render with a defensive state
@mayday-command/portal:test:unit: ✓ falls back to a default error description when errorMessage is not set (25 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/organization/members.molecule.test.tsx (6.367 s)
@mayday-command/portal:test:unit: OrganizationMembersForm
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ shows a loading message while the member list is being fetched (195 ms)
@mayday-command/portal:test:unit: ✓ fetches members and pending invitations for the given organization (70 ms)
@mayday-command/portal:test:unit: ✓ renders a row for each member (70 ms)
@mayday-command/portal:test:unit: ✓ shows an empty state when there are no members (13 ms)
@mayday-command/portal:test:unit: ✓ shows an error message when the member fetch fails (90 ms)
@mayday-command/portal:test:unit: ✓ shows a default error message when the member fetch failure carries no response (27 ms)
@mayday-command/portal:test:unit: ✓ offers only the organization roles, by name (410 ms)
@mayday-command/portal:test:unit: ✓ shows each member's and invitation's role by name, never the raw value (86 ms)
@mayday-command/portal:test:unit: ✓ renders a row for each pending invitation (47 ms)
@mayday-command/portal:test:unit: ✓ shows an empty state when there are no pending invitations (64 ms)
@mayday-command/portal:test:unit: ✓ shows an error message when the pending invitation fetch fails (46 ms)
@mayday-command/portal:test:unit: ✓ shows a default error message when the pending invitation fetch failure carries no response (41 ms)
@mayday-command/portal:test:unit: handleInviteSubmit
@mayday-command/portal:test:unit: ✓ submits the invite and refetches pending invitations on success (176 ms)
@mayday-command/portal:test:unit: ✓ shows an error message when the invite fails (124 ms)
@mayday-command/portal:test:unit: ✓ shows a default error message when the invite failure carries no response (120 ms)
@mayday-command/portal:test:unit: handleRemoveClick
@mayday-command/portal:test:unit: ✓ removes the member row on a successful removal (155 ms)
@mayday-command/portal:test:unit: ✓ shows an error message when the removal fails (155 ms)
@mayday-command/portal:test:unit: ✓ shows a default error message when the removal failure carries no response (124 ms)
@mayday-command/portal:test:unit: handleCancelInvitationClick
@mayday-command/portal:test:unit: ✓ removes the invitation row on a successful cancel (122 ms)
@mayday-command/portal:test:unit: ✓ shows an error message when the cancel fails (137 ms)
@mayday-command/portal:test:unit: ✓ shows a default error message when the cancel failure carries no response (232 ms)
@mayday-command/portal:test:unit: changing a role
@mayday-command/portal:test:unit: ✓ Make Admin saves the new role and shows it (224 ms)
@mayday-command/portal:test:unit: ✓ Make Member saves the new role and shows it (184 ms)
@mayday-command/portal:test:unit: ✓ reloads the page when you change your own role (161 ms)
@mayday-command/portal:test:unit: ✓ shows the API's refusal and keeps the role (194 ms)
@mayday-command/portal:test:unit: read only
@mayday-command/portal:test:unit: ✓ lists members and invitations with nothing to change them (13 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/organisms/portal.menu.test.tsx
@mayday-command/portal:test:unit: PortalMenu
@mayday-command/portal:test:unit: ✓ renders a link row with its icon for a section with an address (378 ms)
@mayday-command/portal:test:unit: ✓ shows the pill on no section by default (42 ms)
@mayday-command/portal:test:unit: ✓ opens an external section in a new tab without leaking the opener (98 ms)
@mayday-command/portal:test:unit: ✓ renders a section with items as a group holding its links (112 ms)
@mayday-command/portal:test:unit: ✓ renders an item with no address as a plain label, not a link (148 ms)
@mayday-command/portal:test:unit: ✓ puts one Coming Soon pill on a section marked coming soon, and none on its items or other sections (74 ms)
@mayday-command/portal:test:unit: ✓ gives link rows and group links a brand-green hover shadow (97 ms)
@mayday-command/portal:test:unit: ✓ leaves out hidden sections (81 ms)
@mayday-command/portal:test:unit: ✓ opens the group holding the current page (43 ms)
@mayday-command/portal:test:unit: ✓ opens and closes a group when it is toggled (110 ms)
@mayday-command/portal:test:unit: ✓ highlights only the link for / (95 ms)
@mayday-command/portal:test:unit: ✓ highlights only the link for /business (90 ms)
@mayday-command/portal:test:unit: ✓ highlights only the link for /directory/abc/create (65 ms)
@mayday-command/portal:test:unit: ✓ treats a select-all as the group opening (68 ms)
@mayday-command/portal:test:unit: items with an except list
@mayday-command/portal:test:unit: ✓ highlights only the item for /ticket (42 ms)
@mayday-command/portal:test:unit: ✓ highlights only the item for /ticket/abc-123 (46 ms)
@mayday-command/portal:test:unit: ✓ highlights only the item for /ticket/department (62 ms)
@mayday-command/portal:test:unit: ✓ highlights only the item for /ticket/department/extra (43 ms)
@mayday-command/portal:test:unit: ✓ still opens the group on an address that only the other item matches (2 ms)
@mayday-command/portal:test:unit: getActiveSectionKeys
@mayday-command/portal:test:unit: ✓ for /business opens ["listings"] (1 ms)
@mayday-command/portal:test:unit: ✓ for /directory opens ["listings"] (1 ms)
@mayday-command/portal:test:unit: ✓ for /directory/abc/create opens ["listings"] (2 ms)
@mayday-command/portal:test:unit: ✓ for /admin opens ["admin"] (22 ms)
@mayday-command/portal:test:unit: ✓ for /businesses opens [] (1 ms)
@mayday-command/portal:test:unit: ✓ for / opens [] (1 ms)
@mayday-command/portal:test:unit: ✓ for /organization opens [] (1 ms)
@mayday-command/portal:test:unit: ✓ finds a group even while it is hidden, so it is open once it appears (1 ms)
@mayday-command/portal:test:unit: ✓ ignores items without an address (1 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:uni PASS tests/unit/tag/tag.service.test.ts (35.985 s)
@mayday-command/api:test:unit: TagService
@mayday-command/api:test:unit: ✓ creates a tag from only its slug and label (630 ms)
@mayday-command/api:test:unit: ✓ deletes a tag for good, leaving the join rows to the database cascade (19 ms)
@mayday-command/api:test:unit: ✓ returns 404 when deleting a missing tag, and deletes nothing (33 ms)
@mayday-command/api:test:unit: ✓ lists every tag by label, with its ticket count (8 ms)
@mayday-command/api:test:unit: ✓ reads one tag, counting only its tickets (31 ms)
@mayday-command/api:test:unit: ✓ reads one tag, counting only its tickets (5 ms)
@mayday-command/api:test:unit: ✓ returns 404 when reading a missing tag (9 ms)
@mayday-command/api:test:unit: ✓ updates a tag, never letting the body change which tag (5 ms)
@mayday-command/api:test:unit: ✓ returns 404 when updating a missing tag (6 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/tag/tag.controller.test.ts (35.861 s)
@mayday-command/api:test:unit: TagController
@mayday-command/api:test:unit: ✓ tagCreateOne is for platform admins and agents, on the route itself where RolesGuard reads it (653 ms)
@mayday-command/api:test:unit: ✓ tagDeleteOne is for platform admins and agents, on the route itself where RolesGuard reads it (23 ms)
@mayday-command/api:test:unit: ✓ tagReadAll is for platform admins and agents, on the route itself where RolesGuard reads it (35 ms)
@mayday-command/api:test:unit: ✓ tagReadOne is for platform admins and agents, on the route itself where RolesGuard reads it (16 ms)
@mayday-command/api:test:unit: ✓ tagUpdateOne is for platform admins and agents, on the route itself where RolesGuard reads it (9 ms)
@mayday-command/api:test:unit: ✓ passes each request to the service (20 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/components/molecules/forms/register.molecule.test.tsx (6.362 s)
@mayday-command/portal:test:unit: RegisterForm
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders all fields and the submit button (545 ms)
@mayday-command/portal:test:unit: ✓ does not render any alert by default (46 ms)
@mayday-command/portal:test:unit: ✓ leaves the email field editable and empty when no prefillEmail is given (55 ms)
@mayday-command/portal:test:unit: ✓ accepts typed input in the email field when it is not locked to an invite (78 ms)
@mayday-command/portal:test:unit: ✓ prefills and locks the email field when prefillEmail is given (67 ms)
@mayday-command/portal:test:unit: ✓ still shows the prefilled email when it arrives after the initial mount, not just when passed up front (73 ms)
@mayday-command/portal:test:unit: pressed state
@mayday-command/portal:test:unit: ✓ says whether the password is shown, through the pressed state of "toggle password visibility" (114 ms)
@mayday-command/portal:test:unit: ✓ says whether the password is shown, through the pressed state of "toggle password confirmation visibility" (122 ms)
@mayday-command/portal:test:unit: togglePasswordVisibility
@mayday-command/portal:test:unit: ✓ toggles the password field icon (74 ms)
@mayday-command/portal:test:unit: ✓ toggles the password field icon back off (148 ms)
@mayday-command/portal:test:unit: ✓ toggles the password confirmation field icon (65 ms)
@mayday-command/portal:test:unit: ✓ toggles the password confirmation field icon back off (129 ms)
@mayday-command/portal:test:unit: schema validation
@mayday-command/portal:test:unit: ✓ shows a validation error when the password is too long (150 ms)
@mayday-command/portal:test:unit: ✓ shows a validation error when the password is missing a required character class (99 ms)
@mayday-command/portal:test:unit: submitRegister
@mayday-command/portal:test:unit: ✓ calls onFormSubmit when the form is submitted (124 ms)
@mayday-command/portal:test:unit: ✓ shows a validation error and skips the API call when the password is too short (132 ms)
@mayday-command/portal:test:unit: ✓ submits the API call with valid passwords (148 ms)
@mayday-command/portal:test:unit: ✓ sends the email lowercased however it was typed (121 ms)
@mayday-command/portal:test:unit: ✓ shows the error alert and calls onFormResponseReceived on API failure (139 ms)
@mayday-command/portal:test:unit: ✓ shows a fallback error alert on a network failure with no HTTP response (140 ms)
@mayday-command/portal:test:unit: ✓ redirects to the email verification page after a successful registration (120 ms)
@mayday-command/portal:test:unit: ✓ falls back to Login when the response carries no verification token (102 ms)
@mayday-command/portal:test:unit: ✓ redirects to the verification page with the invitation token appended when one was provided (81 ms)
@mayday-command/portal:test:unit: ✓ carries the invitation token to Login when the response carries no verification token (82 ms)
@mayday-command/portal:test:unit: ✓ shows the default error alert when the rejection carries no response or message (97 ms)
@mayday-command/portal:test:unit: ✓ shows validation errors and skips the API call when the form data is missing those fields (65 ms)
@mayday-command/portal:test:unit: render with a defensive state
@mayday-command/portal:test:unit: ✓ falls back to a default error description when errorMessage is not set (59 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/templates/portal.template.test.tsx (5.635 s)
@mayday-command/portal:test:unit: PortalTemplate
@mayday-command/portal:test:unit: when the API rejects the session
@mayday-command/portal:test:unit: ✓ redirects to the login page and renders the spinner (138 ms)
@mayday-command/portal:test:unit: when the session is valid
@mayday-command/portal:test:unit: ✓ retrieves the account and renders the authenticated layout (136 ms)
@mayday-command/portal:test:unit: ✓ logs the user out when the logout menu item is pressed (115 ms)
@mayday-command/portal:test:unit: ✓ handles a logout API failure without throwing (36 ms)
@mayday-command/portal:test:unit: ✓ shows the Mayday Command logo and only the account and logout profile actions to a non-admin (369 ms)
@mayday-command/portal:test:unit: ✓ offers Admin Settings in the profile actions to a platform admin (129 ms)
@mayday-command/portal:test:unit: ✓ keeps the page title out of a list, which may only hold list items (105 ms)
@mayday-command/portal:test:unit: ✓ still renders the sidebar when the account has no qualifying access role (151 ms)
@mayday-command/portal:test:unit: ✓ still renders the sidebar when the account only holds a revoked grant (159 ms)
@mayday-command/portal:test:unit: ✓ shows the default-selected organization when the account has organization access (54 ms)
@mayday-command/portal:test:unit: ✓ renders the organization selector as a distinct button showing the active organization (93 ms)
@mayday-command/portal:test:unit: ✓ hides the organization selector when the account has no organization access (49 ms)
@mayday-command/portal:test:unit: ✓ switches the active organization when a different organization is selected (49 ms)
@mayday-command/portal:test:unit: the menu on a phone
@mayday-command/portal:test:unit: ✓ starts closed, and the button names the menu it controls (97 ms)
@mayday-command/portal:test:unit: ✓ opens and closes with the button (130 ms)
@mayday-command/portal:test:unit: ✓ closes with Escape, and gives focus back to the button (173 ms)
@mayday-command/portal:test:unit: ✓ leaves focus alone when Escape is pressed with the menu closed (109 ms)
@mayday-command/portal:test:unit: ✓ ignores other keys while the menu is open (107 ms)
@mayday-command/portal:test:unit: ✓ stops listening for Escape once the page is gone (20 ms)
@mayday-command/portal:test:unit: organization step
@mayday-command/portal:test:unit: ✓ opens automatically on the dashboard for an orgless, non-staff account (43 ms)
@mayday-command/portal:test:unit: ✓ does not open for an account that already has organization access (42 ms)
@mayday-command/portal:test:unit: ✓ does not open for a staff account even with no organization access (55 ms)
@mayday-command/portal:test:unit: ✓ does not open when not on the dashboard route (17 ms)
@mayday-command/portal:test:unit: ✓ closes when dismissed (70 ms)
@mayday-command/portal:test:unit: ✓ exposes openCreateOrganizationModal through OrganizationContext, opening straight to the create view (73 ms)
@mayday-command/portal:test:unit: ✓ closes an explicitly requested modal when dismissed, leaving an account with organizations alone (57 ms)
@mayday-command/portal:test:unit: ✓ reopens a dismissed modal when Add Organization is pressed again (72 ms)
@mayday-command/portal:test:unit: email step
@mayday-command/portal:test:unit: ✓ shows on non-dashboard routes too — the block is global, not page-scoped (17 ms)
@mayday-command/portal:test:unit: ✓ stays open when the locked step is "dismissed" (22 ms)
@mayday-command/portal:test:unit: ✓ comes first for an account whose email is not verified, and withholds the page behind it (16 ms)
@mayday-command/portal:test:unit: ✓ moves on without a reload once the account is re-read as verified (111 ms)
@mayday-command/portal:test:unit: ✓ closes the modal and renders the page once every step is satisfied (67 ms)
@mayday-command/portal:test:unit: ✓ lets the user log out from the modal (53 ms)
@mayday-command/portal:test:unit: when the account retrieval API call fails
@mayday-command/portal:test:unit: ✓ redirects to the login page (5 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:uni PASS tests/unit/mfa/mfa.service.test.ts (36.346 s)
@mayday-command/api:test:unit: MFAService
@mayday-command/api:test:unit: isChallengeRequired
@mayday-command/api:test:unit: ✓ never challenges an account with no verified method, e.g. an unverified email (641 ms)
@mayday-command/api:test:unit: ✓ challenges an account that has never passed 2FA (22 ms)
@mayday-command/api:test:unit: ✓ lets an account through while its last validation is inside 30 days (6 ms)
@mayday-command/api:test:unit: ✓ challenges once it is more than 30 days old (13 ms)
@mayday-command/api:test:unit: ✓ treats the 30-day mark as the boundary (24 ms)
@mayday-command/api:test:unit: ✓ accepts the timestamp as an ISO string, the way it comes back from some drivers (6 ms)
@mayday-command/api:test:unit: ✓ honours MFA_REVALIDATION_DAYS (16 ms)
@mayday-command/api:test:unit: ✓ falls back to 30 days when MFA_REVALIDATION_DAYS is "" (7 ms)
@mayday-command/api:test:unit: ✓ falls back to 30 days when MFA_REVALIDATION_DAYS is "abc" (7 ms)
@mayday-command/api:test:unit: ✓ falls back to 30 days when MFA_REVALIDATION_DAYS is "0" (50 ms)
@mayday-command/api:test:unit: ✓ falls back to 30 days when MFA_REVALIDATION_DAYS is "-3" (5 ms)
@mayday-command/api:test:unit: startChallenge
@mayday-command/api:test:unit: ✓ issues a challenge, stores only the hash, and returns the token without any session (27 ms)
@mayday-command/api:test:unit: ✓ expires the code ten minutes out and opens the resend window after one (21 ms)
@mayday-command/api:test:unit: ✓ reuses a live challenge instead of sending another email or resetting its attempts (18 ms)
@mayday-command/api:test:unit: ✓ stops after five challenges in an hour (429) without sending anything (6 ms)
@mayday-command/api:test:unit: ✓ allows a challenge when fewer than five were issued in the hour (20 ms)
@mayday-command/api:test:unit: ✓ clears out challenges older than an hour first (5 ms)
@mayday-command/api:test:unit: ✓ fails clearly when a stored challenge names a method that is no longer registered (75 ms)
@mayday-command/api:test:unit: resend
@mayday-command/api:test:unit: ✓ passes on an invalid or expired token without touching anything (10 ms)
@mayday-command/api:test:unit: ✓ rejects a token whose challenge does not exist for that account (6 ms)
@mayday-command/api:test:unit: ✓ answers 429 with retryAfterSeconds inside the cooldown and sends nothing (48 ms)
@mayday-command/api:test:unit: ✓ after the cooldown, ends the old challenge and issues a fresh one with a new token (18 ms)
@mayday-command/api:test:unit: ✓ counts a resend toward the hourly cap (26 ms)
@mayday-command/api:test:unit: ✓ refuses a deactivated account (6 ms)
@mayday-command/api:test:unit: verify
@mayday-command/api:test:unit: ✓ rejects a bad token before looking anything up (41 ms)
@mayday-command/api:test:unit: ✓ looks the challenge up by id and account, asking for its hash by name (22 ms)
@mayday-command/api:test:unit: ✓ says the code expired when there is no such challenge (6 ms)
@mayday-command/api:test:unit: ✓ says the code expired once its time is up, without counting an attempt (20 ms)
@mayday-command/api:test:unit: ✓ refuses without comparing once attempts are past the cap (7 ms)
@mayday-command/api:test:unit: ✓ counts down the remaining attempts on a wrong code and issues no session (23 ms)
@mayday-command/api:test:unit: ✓ ends the challenge on the final wrong attempt (7 ms)
@mayday-command/api:test:unit: ✓ still accepts the right code on the final attempt (17 ms)
@mayday-command/api:test:unit: ✓ on the right code: clears the account challenges, stamps the 30-day clock, and only then issues the cookie (15 ms)
@mayday-command/api:test:unit: ✓ treats a token for an account that no longer exists as invalid (403), not a 500 (6 ms)
@mayday-command/api:test:unit: ✓ refuses a deactivated account even with the right code, issuing no session and no stamp (16 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/components/molecules/message-editor.molecule.test.tsx (23.276 s)
@mayday-command/portal:test:unit: MessageEditor
@mayday-command/portal:test:unit: ✓ shows the Markdown it is given as formatted text (1435 ms)
@mayday-command/portal:test:unit: ✓ draws a ring around the editing area while it has focus (286 ms)
@mayday-command/portal:test:unit: ✓ reports Markdown when the formatting changes (917 ms)
@mayday-command/portal:test:unit: ✓ has a H1 heading button, which makes the line a heading (563 ms)
@mayday-command/portal:test:unit: ✓ has a H2 heading button, which makes the line a heading (468 ms)
@mayday-command/portal:test:unit: ✓ has a H3 heading button, which makes the line a heading (409 ms)
@mayday-command/portal:test:unit: ✓ has a Numbered list button (330 ms)
@mayday-command/portal:test:unit: ✓ has a Code block button (344 ms)
@mayday-command/portal:test:unit: ✓ has bold and italic buttons that press without changing the text (643 ms)
@mayday-command/portal:test:unit: ✓ replaces what it shows when the parent changes the Markdown (303 ms)
@mayday-command/portal:test:unit: ✓ shows an error message under the field in either view (348 ms)
@mayday-command/portal:test:unit: ✓ marks the editing area invalid and described by the message while there is an error (440 ms)
@mayday-command/portal:test:unit: ✓ can be removed from the page (154 ms)
@mayday-command/portal:test:unit: links
@mayday-command/portal:test:unit: ✓ does nothing when the prompt is cancelled (208 ms)
@mayday-command/portal:test:unit: ✓ asks for an address each time, and copes with an address or an empty answer (498 ms)
@mayday-command/portal:test:unit: Markdown view
@mayday-command/portal:test:unit: ✓ swaps to a plain box holding the Markdown, edits it, and swaps back (591 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:uni PASS tests/unit/assets/assets.service.test.ts (36.611 s)
@mayday-command/api:test:unit: AssetsService
@mayday-command/api:test:unit: upload with the logo rules
@mayday-command/api:test:unit: ✓ stores the logo as a PNG under a new key, and records the asset (692 ms)
@mayday-command/api:test:unit: ✓ fits a wide logo inside 800 by 800 without cropping, keeping its shape (43 ms)
@mayday-command/api:test:unit: ✓ fits a tall logo inside 800 by 800 the same way (28 ms)
@mayday-command/api:test:unit: ✓ enlarges a logo smaller than 800 by 800 to fill the box, keeping its shape (18 ms)
@mayday-command/api:test:unit: ✓ refuses a missing file (400) (32 ms)
@mayday-command/api:test:unit: ✓ refuses a logo over 2 MB (413) before reading it (29 ms)
@mayday-command/api:test:unit: ✓ refuses a file whose contents are not an allowed image, whatever its name says (415) (6 ms)
@mayday-command/api:test:unit: ✓ deletes the stored bytes again if recording the asset fails (80 ms)
@mayday-command/api:test:unit: upload without a transform
@mayday-command/api:test:unit: ✓ stores the original bytes with their detected type (6 ms)
@mayday-command/api:test:unit: upload with the attachment rules
@mayday-command/api:test:unit: ✓ stores a text file as uploaded, with its detected type (11 ms)
@mayday-command/api:test:unit: ✓ stores a JSON file as uploaded, with its detected type (4 ms)
@mayday-command/api:test:unit: ✓ stores a PDF as uploaded, with its detected type (4 ms)
@mayday-command/api:test:unit: ✓ refuses a type that is not allowed for attachments (415) (10 ms)
@mayday-command/api:test:unit: ✓ refuses an attachment over 5 MB (413) (5 ms)
@mayday-command/api:test:unit: delete
@mayday-command/api:test:unit: ✓ removes the stored bytes, then the row (42 ms)
@mayday-command/api:test:unit: getDownloadURL
@mayday-command/api:test:unit: ✓ gives a platform:admin a signed link to any asset (6 ms)
@mayday-command/api:test:unit: ✓ gives a platform:agent a signed link to any asset (34 ms)
@mayday-command/api:test:unit: ✓ gives a member of the organization a signed link to its logo (5 ms)
@mayday-command/api:test:unit: ✓ refuses another organization's logo with the same 404 as a missing file (5 ms)
@mayday-command/api:test:unit: ✓ refuses an asset nothing uses to anyone but platform staff (5 ms)
@mayday-command/api:test:unit: ✓ refuses an account in no organization (24 ms)
@mayday-command/api:test:unit: ✓ returns 404 for an asset that does not exist (15 ms)
@mayday-command/api:test:unit: ticket attachments
@mayday-command/api:test:unit: ✓ gives the requester a signed link to an attachment on their ticket (7 ms)
@mayday-command/api:test:unit: ✓ gives an organization admin a signed link to an attachment on any of the organization's tickets (25 ms)
@mayday-command/api:test:unit: ✓ refuses an organization member an attachment on someone else's ticket (5 ms)
@mayday-command/api:test:unit: ✓ refuses the requester once they no longer belong to the ticket's organization (14 ms)
@mayday-command/api:test:unit: ✓ refuses an attachment on an internal note to everyone but platform staff (4 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/components/molecules/forms/account/security.molecule.test.tsx (5.145 s)
@mayday-command/portal:test:unit: AccountSecurityForm
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders the current password, new password and confirmation fields (242 ms)
@mayday-command/portal:test:unit: ✓ does not render any alert by default (27 ms)
@mayday-command/portal:test:unit: ✓ renders the EyeFilledIcon for all three fields by default (31 ms)
@mayday-command/portal:test:unit: pressed state
@mayday-command/portal:test:unit: ✓ says whether the password is shown, through the pressed state of "toggle current password visibility" (388 ms)
@mayday-command/portal:test:unit: ✓ says whether the password is shown, through the pressed state of "toggle password visibility" (102 ms)
@mayday-command/portal:test:unit: ✓ says whether the password is shown, through the pressed state of "toggle password confirmation visibility" (94 ms)
@mayday-command/portal:test:unit: togglePasswordVisibility
@mayday-command/portal:test:unit: ✓ toggles the current password field icon (159 ms)
@mayday-command/portal:test:unit: ✓ toggles the password field icon (156 ms)
@mayday-command/portal:test:unit: ✓ toggles the password confirmation field icon (148 ms)
@mayday-command/portal:test:unit: submitForm
@mayday-command/portal:test:unit: ✓ calls onFormSubmit when the form is submitted with valid passwords (107 ms)
@mayday-command/portal:test:unit: ✓ submits the API call with valid passwords (86 ms)
@mayday-command/portal:test:unit: ✓ shows a validation error and skips the API call when the password is too short (79 ms)
@mayday-command/portal:test:unit: ✓ shows a validation error when the password is too long (77 ms)
@mayday-command/portal:test:unit: ✓ shows a validation error when the password does not meet the character requirements (66 ms)
@mayday-command/portal:test:unit: ✓ shows the error alert and calls onFormResponseReceived on API failure (92 ms)
@mayday-command/portal:test:unit: ✓ needs the current password, and skips the API call without it (58 ms)
@mayday-command/portal:test:unit: ✓ does not hold the current password to the strength rule, so an older weak one can be entered (70 ms)
@mayday-command/portal:test:unit: ✓ shows what the API says when the current password is wrong (83 ms)
@mayday-command/portal:test:unit: ✓ joins several API validation messages into one (99 ms)
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/markdown.atom.test.tsxhen the form data is missing those fields (59 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/admin/tags/[id].test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/verify/email.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/password/reset.molecule.test.tsx
@mayday-command/portal:test:unit: ✓ opens in a new tab, without giving the page to the other site (391 ms)
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/setup/register.molecule.test.tsx
@mayday-command/api:test:unit: emailRequest
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: SetupRegisterFormomponents/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/admin/tags/[id].test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/verify/email.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/password/reset.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/atoms/attachment-link.atom.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/setup/register.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/main.menu.test.tsx
@mayday-command/api:test:unit: ✓ issues a code when the previous one has expired (6 ms)
@mayday-command/api:test:unit: ✓ does not re-send while a code is live, and still returns a token and cooldown (37 ms)
@mayday-command/api:test:unit: emailResend
@mayday-command/api:test:unit: ✓ decodes the token while ignoring expiration (13 ms)
@mayday-command/api:test:unit: ✓ throws ForbiddenException when the token matches no account (6 ms)
@mayday-command/api:test:unit: ✓ refuses a deactivated account, sending no code (20 ms)
@mayday-command/api:test:unit: ✓ throws BadRequestException when the email is already verified (6 ms)
@mayday-command/api:test:unit: ✓ throws a 429 with retryAfterSeconds inside the cooldown (26 ms)
@mayday-command/api:test:unit: ✓ rotates the code once the cooldown has passed (32 ms)
@mayday-command/api:test:unit: emailConfirm
@mayday-command/api:test:unit: ✓ refuses a deactivated account without checking the code (19 ms)
@mayday-command/api:test:unit: ✓ throws ForbiddenException when the token matches no account (8 ms)
@mayday-command/api:test:unit: ✓ throws BadRequestException when the email is already verified (6 ms)
@mayday-command/api:test:unit: ✓ throws BadRequestException when no code has been issued (10 ms)
@mayday-command/api:test:unit: ✓ throws BadRequestException when the code has expired (6 ms)
@mayday-command/api:test:unit: ✓ rejects without comparing once attempts exceed the cap (21 ms)
@mayday-command/api:test:unit: ✓ reports the remaining attempts on a wrong code (67 ms)
@mayday-command/api:test:unit: ✓ invalidates the code on the final wrong attempt (33 ms)
@mayday-command/api:test:unit: ✓ still accepts the correct code on the final attempt (25 ms)
@mayday-command/api:test:unit: ✓ records the verification, preserves other records, clears the challenge, and queues the welcome email (24 ms)
@mayday-command/api:test:unit: ✓ verifies an account that has no verifications yet (11 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/invitation/invitation.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/organization/organization.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/mfa/mfa.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/department/department.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/department/department.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/message-queue/mq.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/email/email.service.test.ts
@mayday-command/api:test:unit: RU ✓ renders every field and the submit button, with no alert (440 ms)
@mayday-command/portal:test:unit: password visibility
@mayday-command/portal:test:unit: ✓ switches the icon with "toggle password visibility", and back (202 ms)
@mayday-command/portal:test:unit: ✓ switches the icon with "toggle password confirmation visibility", and back (150 ms)
@mayday-command/portal:test:unit: pressed state
@mayday-command/portal:test:unit: ✓ says whether the password is shown, through the pressed state of "toggle password visibility" (118 ms)
@mayday-command/portal:test:unit: ✓ says whether the password is shown, through the pressed state of "toggle password confirmation visibility" (91 ms)
@mayday-command/portal:test:unit: validation
@mayday-command/portal:test:unit: ✓ shows the password rule and skips the API when the password is weak (148 ms)
@mayday-command/portal:test:unit: ✓ shows every required field when the form is empty (104 ms)
@mayday-command/portal:test:unit: submit
@mayday-command/portal:test:unit: ✓ creates the admin with credentials, so the API can set the session cookie (99 ms)
@mayday-command/portal:test:unit: ✓ sends the admin to the setup verify page with the token, keeping the spinner up (152 ms)
@mayday-command/portal:test:unit: ✓ falls back to Login when the response carries no verification token (82 ms)
@mayday-command/portal:test:unit: ✓ replaces the form with a Login link when the install already has an admin (409) (118 ms)
@mayday-command/portal:test:unit: ✓ shows the API error and keeps the form when the email is already used (403) (215 ms)
@mayday-command/portal:test:unit: ✓ shows the error on a network failure with no response (99 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:uni PASS tests/unit/ticket/ticket.controller.test.ts (37.811 s)
@mayday-command/api:test:unit: TicketController
@mayday-command/api:test:unit: ✓ ticketAddMessage needs a role; the service decides which tickets that role reaches (110 ms)
@mayday-command/api:test:unit: ✓ ticketCreateOne needs a role; the service decides which tickets that role reaches (58 ms)
@mayday-command/api:test:unit: ✓ ticketReadAll needs a role; the service decides which tickets that role reaches (7 ms)
@mayday-command/api:test:unit: ✓ ticketReadOne needs a role; the service decides which tickets that role reaches (18 ms)
@mayday-command/api:test:unit: ✓ ticketUpdateOne needs a role; the service decides which tickets that role reaches (23 ms)
@mayday-command/api:test:unit: ✓ passes each request, with its files and the signed-in account, to the service (8 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/invitation/invitation.service.test.ts (37.903 s)
@mayday-command/api:test:unit: InvitationService
@mayday-command/api:test:unit: create
@mayday-command/api:test:unit: ✓ refuses to invite an existing member of the organization (409) (838 ms)
@mayday-command/api:test:unit: ✓ refuses a platform invitation to an account that already has a role (409) (71 ms)
@mayday-command/api:test:unit: ✓ revokes a still-pending invitation for the same email and organization before sending a new one (59 ms)
@mayday-command/api:test:unit: ✓ looks for a pending platform invitation with no organization (17 ms)
@mayday-command/api:test:unit: ✓ throws NotFoundException when the inviting account does not exist (8 ms)
@mayday-command/api:test:unit: ✓ refuses an organization invitation that offers a platform role (400) (10 ms)
@mayday-command/api:test:unit: ✓ refuses a platform invitation that offers an organization role (400) (35 ms)
@mayday-command/api:test:unit: ✓ throws NotFoundException when organizationID is given but not found (6 ms)
@mayday-command/api:test:unit: ✓ creates an organization-scoped invitation when organizationID resolves (7 ms)
@mayday-command/api:test:unit: ✓ creates the invitation and emails the token, without returning it (33 ms)
@mayday-command/api:test:unit: a deactivated organization
@mayday-command/api:test:unit: ✓ gets no new invitations (5 ms)
@mayday-command/api:test:unit: ✓ can’t be joined (19 ms)
@mayday-command/api:test:unit: ✓ doesn’t let its admin revoke an invitation (5 ms)
@mayday-command/api:test:unit: accept
@mayday-command/api:test:unit: ✓ throws NotFoundException when the invitation does not exist (18 ms)
@mayday-command/api:test:unit: ✓ throws ForbiddenException when the invitation is not pending (42 ms)
@mayday-command/api:test:unit: ✓ throws NotFoundException when the accepting account does not exist (17 ms)
@mayday-command/api:test:unit: ✓ throws ForbiddenException when the account email does not match the invite (8 ms)
@mayday-command/api:test:unit: ✓ joins the organization, offers the role, and marks the invitation Accepted (36 ms)
@mayday-command/api:test:unit: preview
@mayday-command/api:test:unit: ✓ throws NotFoundException when the invitation does not exist (25 ms)
@mayday-command/api:test:unit: ✓ throws ForbiddenException when the invitation is not pending (12 ms)
@mayday-command/api:test:unit: ✓ returns the public-safe invitation details (9 ms)
@mayday-command/api:test:unit: ✓ omits organizationName for a platform invitation (9 ms)
@mayday-command/api:test:unit: decline
@mayday-command/api:test:unit: ✓ throws NotFoundException when the invitation does not exist (8 ms)
@mayday-command/api:test:unit: ✓ throws ForbiddenException when the invitation is not pending (9 ms)
@mayday-command/api:test:unit: ✓ marks the invitation Declined on success (6 ms)
@mayday-command/api:test:unit: readOrganizationAll
@mayday-command/api:test:unit: ✓ returns the pending invitations for the organization (13 ms)
@mayday-command/api:test:unit: revoke
@mayday-command/api:test:unit: ✓ throws NotFoundException when the invitation does not exist (11 ms)
@mayday-command/api:test:unit: ✓ throws ForbiddenException when the invitation is not pending (37 ms)
@mayday-command/api:test:unit: ✓ throws ForbiddenException for an organization:admin who does not belong to the organization (10 ms)
@mayday-command/api:test:unit: ✓ lets an organization:admin revoke an invitation for an organization they belong to (19 ms)
@mayday-command/api:test:unit: ✓ lets a platform:admin revoke a platform invitation with no organization (10 ms)
@mayday-command/api:test:unit: ✓ lets a platform:agent revoke a platform invitation with no organization (12 ms)
@mayday-command/api:test:unit: expiry
@mayday-command/api:test:unit: ✓ refuses an expired invitation by ID, and marks it Expired (8 ms)
@mayday-command/api:test:unit: ✓ refuses an expired invitation by token too (71 ms)
@mayday-command/api:test:unit: ✓ refuses to decline an expired invitation by ID (4 ms)
@mayday-command/api:test:unit: ✓ accepts an invitation that has not expired yet (4 ms)
@mayday-command/api:test:unit: readAccountAll
@mayday-command/api:test:unit: ✓ returns the signed-in account's pending invitations by its email, without looking it up again (24 ms)
@mayday-command/api:test:unit: acceptInviteByID
@mayday-command/api:test:unit: ✓ throws NotFoundException when the invitation does not exist (23 ms)
@mayday-command/api:test:unit: ✓ throws ForbiddenException when the invitation is not pending (5 ms)
@mayday-command/api:test:unit: ✓ throws NotFoundException when the accepting account does not exist (16 ms)
@mayday-command/api:test:unit: ✓ throws ForbiddenException when the account email does not match the invite (12 ms)
@mayday-command/api:test:unit: ✓ joins the organization, offers the role, and marks the invitation Accepted (16 ms)
@mayday-command/api:test:unit: declineInviteByID
@mayday-command/api:test:unit: ✓ throws NotFoundException when the invitation does not exist (5 ms)
@mayday-command/api:test:unit: ✓ throws ForbiddenException when the invitation is not pending (17 ms)
@mayday-command/api:test:unit: ✓ throws NotFoundException when the requesting account does not exist (5 ms)
@mayday-command/api:test:unit: ✓ throws ForbiddenException when the account email does not match the invite (19 ms)
@mayday-command/api:test:unit: ✓ marks the invitation Declined on success (6 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/organization/organization.service.test.ts (38.169 s)
@mayday-command/api:test:unit: OrganizationService
@mayday-command/api:test:unit: create
@mayday-command/api:test:unit: ✓ adds a creator with no role to the organization as organization:admin (902 ms)
@mayday-command/api:test:unit: ✓ adds a customer creator to the organization, leaving their role to assignRole (6 ms)
@mayday-command/api:test:unit: ✓ does not add a platform:admin creator to the organization (35 ms)
@mayday-command/api:test:unit: ✓ does not add a platform:agent creator to the organization (24 ms)
@mayday-command/api:test:unit: readMembers
@mayday-command/api:test:unit: ✓ returns each member with the role they hold in this organization (7 ms)
@mayday-command/api:test:unit: changeMemberRole
@mayday-command/api:test:unit: ✓ locks the organization, then promotes the member (7 ms)
@mayday-command/api:test:unit: ✓ demotes an admin when another admin remains (26 ms)
@mayday-command/api:test:unit: ✓ refuses to demote the organization's last admin (68 ms)
@mayday-command/api:test:unit: ✓ writes nothing when the member already has the role, even the last admin (6 ms)
@mayday-command/api:test:unit: ✓ returns 404 for an account that is not a member (22 ms)
@mayday-command/api:test:unit: removeMember
@mayday-command/api:test:unit: ✓ locks the organization, then removes the membership (25 ms)
@mayday-command/api:test:unit: ✓ lets an organization admin go when another admin remains, including removing themselves (5 ms)
@mayday-command/api:test:unit: ✓ refuses to remove the organization's last admin (21 ms)
@mayday-command/api:test:unit: ✓ returns 404 for an account that is not a member (5 ms)
@mayday-command/api:test:unit: ✓ returns 404 for an organization that does not exist (30 ms)
@mayday-command/api:test:unit: readAll
@mayday-command/api:test:unit: ✓ returns every active organization to a platform:admin (4 ms)
@mayday-command/api:test:unit: ✓ returns every active organization to a platform:agent (12 ms)
@mayday-command/api:test:unit: ✓ returns only the organizations a organization:admin account belongs to (4 ms)
@mayday-command/api:test:unit: ✓ returns only the organizations a organization:member account belongs to (30 ms)
@mayday-command/api:test:unit: ✓ returns only the organizations a null account belongs to (4 ms)
@mayday-command/api:test:unit: readOne
@mayday-command/api:test:unit: ✓ throws NotFoundException when the organization does not exist (24 ms)
@mayday-command/api:test:unit: ✓ returns the organization when found (3 ms)
@mayday-command/api:test:unit: update
@mayday-command/api:test:unit: ✓ throws NotFoundException when the organization does not exist (14 ms)
@mayday-command/api:test:unit: ✓ updates the organization when found (3 ms)
@mayday-command/api:test:unit: ✓ always updates the organization in the route, even if the body names another (4 ms)
@mayday-command/api:test:unit: PASS tests/unit/components/organisms/onboarding.modal.test.tsx
@mayday-command/portal:test:unit: OnboardingModal
@mayday-command/portal:test:unit: focus
@mayday-command/portal:test:unit: ✓ moves focus to the main content when the modal closes (284 ms)
@mayday-command/portal:test:unit: ✓ leaves focus on the button the modal gave it back to (111 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/admin/tags/[id].test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/verify/email.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/password/reset.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/templates/account.template.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/organization/details.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/main.menu.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/onboarding-stepper.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/onboarding/email.step.test.tsx
@mayday-command/portal:test:unit: ✓ leaves focus alone while the modal stays open (11 ms)molecule.test.tsx
@mayday-command/portal:test:unit: ✓ becomes inert when the modal opens and is cleared when it closes (8 ms)
@mayday-command/portal:test:unit: ✓ is cleared when the modal unmounts while open (12 ms)
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders nothing when closed (5 ms)
@mayday-command/portal:test:unit: ✓ renders the component for the active step (21 ms)
@mayday-command/portal:test:unit: ✓ renders no step when onboarding is complete (4 ms)
@mayday-command/portal:test:unit: ✓ passes the step everything it needs (22 ms)
@mayday-command/portal:test:unit: dismissal
@mayday-command/portal:test:unit: ✓ locks the modal on the email step (17 ms)
@mayday-command/portal:test:unit: ✓ lets the organization step be closed (6 ms)
@mayday-command/portal:test:unit: ✓ calls onClose when the modal asks to close (37 ms)
@mayday-command/portal:test:unit: stepper
@mayday-command/portal:test:unit: ✓ shows the progress indicator with the applicable steps (7 ms)
@mayday-command/portal:test:unit: ✓ hides the progress indicator when there is only one step (21 ms)
@mayday-command/portal:test:unit: spinner
@mayday-command/portal:test:unit: ✓ is hidden by default (6 ms)
@mayday-command/portal:test:unit: ✓ follows the busy state a step reports (27 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/admin/tags/[id].test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/verify/email.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/password/reset.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/templates/account.template.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/register.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/organization/details.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/main.menu.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/onboarding-stepper.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/onboarding/email.step.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/account/details.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/organization/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/mfa.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/admin/accounts/index.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:uni ✓ delegates to the service with the job id param (9 ms)x
@mayday-command/api:test:unit: retryAllFailedJobs
@mayday-command/api:test:unit: ✓ delegates to the service (4 ms)
@mayday-command/api:test:unit: getQueueStats
@mayday-command/api:test:unit: ✓ delegates to the service (112 ms)
@mayday-command/api:test:unit: removeAllFailedJobs
@mayday-command/api:test:unit: ✓ delegates to the service (10 ms)
@mayday-command/api:test:unit: removeJob
@mayday-command/api:test:unit: ✓ delegates to the service with the job id param (21 ms)
@mayday-command/api:test:unit: access control
@mayday-command/api:test:unit: ✓ restricts getFailedJobs to staff roles (8 ms)
@mayday-command/api:test:unit: ✓ restricts getQueueStats to staff roles (14 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.docs.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/email/email.processor.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/utils/strategy/AccessTokenStrategy.strategy.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.setup.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/mfa/mfa.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/department/department.service.test.ts
@mayday-command/portal:test:unit: ✓ says whether the password is shown, through the pressed state of "toggle password confirmation visibility" (82 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:uni ✓ restricts retryAllFailedJobs to staff roles (6 ms).tsx
@mayday-command/api:test:unit: ✓ restricts retryFailedJob to staff roles (26 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket-changes.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.docs.test.ts
@mayday-command/api:test:unit: RU ✓ shows the default error alert when the rejection carries no response or message (55 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: ✓ sends the user to login when the API asks for a second factor instead of signing them in (32 ms)
@mayday-command/portal:test:unit:
@mayday-command/api:test:unit: t: ✓ shows a validation error and skips the API call when the form data is missing those fields (31 ms)
@mayday-command/api:test:unit: t:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket-changes.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RU render with a defensive state
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/admin/tags/[id].test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/verify/email.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/password/reset.molecule.test.tsx
@mayday-command/portal:test:uni ✓ records performedBy in the log line when given (27 ms)t.tsx
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders the code field, verify button, and an enabled resend button (439 ms)
@mayday-command/portal:test:unit: ✓ does not render any alert by default (137 ms)
@mayday-command/portal:test:unit: submit
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/api:test:unit: t:
@mayday-command/api:test:unit: RU ✓ shows the success alert and redirects to Login after verifying (156 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/admin/tags/[id].test.tsx
@mayday-command/portal:test:uni ✓ keeps only platform staff, combined with the other filters in each searched field (25 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket-changes.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.docs.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/email/email.processor.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/utils/strategy/AccessTokenStrategy.strategy.test.ts
@mayday-command/api:test:unit: ✓ defaults page to 1 and limit to 25 when not given (16 ms)ives one (79 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: ✓ builds an OR-across-fields where clause when search is given (21 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RU resendunit/ticket/ticket-changes.test.ts
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: ✓ counts the cooldown down and re-enables the button (143 ms)
@mayday-command/portal:test:uni ✓ throws NotFoundException when account does not exist (6 ms)
@mayday-command/api:test:unit: ✓ locks the account out on the fifth wrong password (429) (33 ms)
@mayday-command/api:test:unit: ✓ keeps the generic message for wrong passwords short of the cap (12 ms)
@mayday-command/api:test:unit: ✓ clears the attempt count on a correct password (13 ms)
@mayday-command/api:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/mfa.molecule.test.tsx
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:uni ✓ returns a challenge and issues NO cookie when 2FA has lapsed (9 ms)
@mayday-command/api:test:unit: ✓ does not start a challenge when the password is wrong (6 ms)
@mayday-command/api:test:unit: ✓ does not start a challenge for a deactivated account (6 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket-changes.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.docs.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/email/email.processor.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/utils/strategy/AccessTokenStrategy.strategy.test.ts
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: ✓ stops the countdown timer on unmount (6 ms)t.test.tsx
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/admin/tags/[id].test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/verify/email.molecule.test.tsx
@mayday-command/portal:test:uni ✓ throws ForbiddenException when user is not found (12 ms)tsx
@mayday-command/api:test:unit: ✓ throws ForbiddenException when passwords do not match (5 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket-changes.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.docs.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/email/email.processor.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/utils/strategy/AccessTokenStrategy.strategy.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.setup.test.ts
@mayday-command/api:test:unit: ✓ asks for the stored password hash, which is not selected by default (172 ms)
@mayday-command/api:test:unit: ✓ refuses a wrong current password (403), changing nothing and issuing no cookie (12 ms)
@mayday-command/api:test:unit: ✓ locks the account out of password changes on the fifth wrong current password (429) (8 ms)
@mayday-command/api:test:unit: ✓ lets the change through once the lockout has passed (14 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket-changes.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.docs.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/email/email.processor.test.ts
@mayday-command/api:test:unit: RU ✓ requests a new code, swaps in the fresh token, and restarts the countdown (144 ms)
@mayday-command/portal:test:uni ✓ refuses a new password that is the same as the current one (403) (9 ms)
@mayday-command/api:test:unit: ✓ logs a wrong current password by account ID, never the email (32 ms)
@mayday-command/api:test:unit: ✓ checks the current password before whether the new ones match (10 ms)
@mayday-command/api:test:unit: ✓ updates the password on success (6 ms)
@mayday-command/api:test:unit: passwordForgot
@mayday-command/api:test:unit: ✓ gives an unknown email the same answer as a real one, sending and saving nothing (8 ms)
@mayday-command/api:test:unit: ✓ stores only an argon2 hash of the reset token, and emails the token itself (6 ms)
@mayday-command/api:test:unit: ✓ shows the error without a countdown on other failures (68 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:uni ✓ throws ForbiddenException when passwords do not match (51 ms)e.test.tsx
@mayday-command/api:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/admin/tags/[id].test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/verify/email.molecule.test.tsx
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket-changes.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.docs.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/email/email.processor.test.ts
@mayday-command/api:test:unit: RU submitunit/utils/strategy/AccessTokenStrategy.strategy.test.ts
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: ✓ rejects a malformed code without calling the API (71 ms)ule.test.tsx
@mayday-command/portal:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket-changes.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.docs.test.ts
@mayday-command/api:test:unit: RU ✓ shows the API message and does not advance when the code is rejected (34 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: resendts/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: ✓ requests a new code, swaps in the fresh token, and restarts the cooldown (100 ms)
@mayday-command/portal:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket-changes.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.docs.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/email/email.processor.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/utils/strategy/AccessTokenStrategy.strategy.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.setup.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/mfa/mfa.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/department/department.service.test.ts
@mayday-command/api:test:unit: RU ✓ shows the error without a countdown on other failures (67 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/admin/tags/[id].test.tsx
@mayday-command/api:test:unit: ✓ touches no tickets when they hold none (5 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: isSetupAdminRequired/ticket-changes.test.ts
@mayday-command/api:test:unit: ✓ reports setup as required while no platform:admin exists (11 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RU ✓ says it is loading until the answer arrives (19 ms)
@mayday-command/portal:test:uni ✓ reports setup as done once a platform:admin exists (7 ms)
@mayday-command/api:test:unit: setupAdmin
@mayday-command/api:test:unit: ✓ creates the first account as platform:admin under the setup lock, then signs it in (19 ms)
@mayday-command/api:test:unit: ✓ takes the lock before checking for an existing admin (5 ms)
@mayday-command/api:test:unit: ✓ refuses once a platform:admin exists (409), creating nothing and signing no one in (20 ms)
@mayday-command/api:test:unit: ✓ refuses an email that another account already uses (25 ms)
@mayday-command/api:test:unit: ✓ refuses mismatched passwords before touching the database (5 ms)
@mayday-command/api:test:unit: register
@mayday-command/api:test:unit: ✓ throws ForbiddenException when passwords do not match (35 ms)
@mayday-command/api:test:unit: ✓ registers a new user on success (5 ms)
@mayday-command/api:test:unit: ✓ throws ForbiddenException on a unique-constraint violation (23505) (12 ms)
@mayday-command/api:test:unit: ✓ throws InternalServerErrorException for other QueryFailedErrors (6 ms)
@mayday-command/api:test:unit: ✓ shows an error when the load fails (15 ms)ected Error instances (25 ms)
@mayday-command/portal:test:unit: searching
@mayday-command/portal:test:unit:
@mayday-command/portal:test:uni ✓ returns the session account, with its grants, looked up by its own ID (15 ms)
@mayday-command/api:test:unit: readAll
@mayday-command/api:test:unit: ✓ throws NotFoundException when no users are found (5 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/portal:test:unit: RUNS tests/unit/pages/admin/tags/[id].test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/verify/email.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/templates/account.template.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/register.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/organization/details.molecule.test.tsx
@mayday-command/portal:test:uni ✓ updates the requester's own account on success (21 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket-changes.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.docs.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/email/email.processor.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/utils/strategy/AccessTokenStrategy.strategy.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.setup.test.ts
@mayday-command/api:test:unit: RU ✓ sends the search text and the status choice "every" (117 ms)
@mayday-command/portal:test:unit: paging
@mayday-command/portal:test:unit: ✓ moves forward and back, disabling the button at each end (260 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/account/details.molecule.test.tsx
@mayday-command/portal:test:unit: AccountDetailsForm
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders the first name, last name, and email fields from context (136 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket-changes.test.ts
@mayday-command/api:test:unit: RU renderunit/account/account.service.test.ts
@mayday-command/portal:test:unit: ✓ renders the name input and submit button (250 ms)
@mayday-command/portal:test:unit: ✓ does not render an alert by default (6 ms)
@mayday-command/portal:test:unit: schema validation
@mayday-command/portal:test:unit: ✓ shows an error when the name is too short (59 ms)
@mayday-command/portal:test:unit: ✓ shows an error when the name is too long (28 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: submitFormnit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:uni DepartmentServiceFormSubmit and axios with the expected data on success (24 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket-changes.test.ts
@mayday-command/api:test:unit: RU ✓ calls onSuccess instead of the default redirect when provided (33 ms)
@mayday-command/portal:test:unit: ✓ shows the error alert and calls onFormResponseReceived on axios failure (36 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:uni ✓ adds a platform:agent to the department (27 ms)create.molecule.test.tsx
@mayday-command/api:test:unit: ✓ refuses an account whose role is organization:admin (400) (66 ms)
@mayday-command/api:test:unit: ✓ refuses an account whose role is organization:member (400) (7 ms)
@mayday-command/api:test:unit: ✓ returns 404 for a missing department or account (6 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RU ✓ marks only the active step as the current one (29 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/admin/tags/[id].test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/verify/email.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/templates/account.template.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/register.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/organization/details.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/main.menu.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/onboarding-stepper.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/onboarding/email.step.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/account/details.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/atoms/spinner.atom.test.tsx
@mayday-command/portal:test:unit: ✓ checks off the steps before the active one and numbers the rest (22 ms)t.tsx
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:uni ✓ unassigns the agent from the department's active tickets, with an event by the admin (21 ms)
@mayday-command/api:test:unit: ✓ only removes the membership when the agent holds no active tickets there (5 ms)
@mayday-command/api:test:unit: ✓ returns 404 when the account is not in the department (21 ms)
@mayday-command/api:test:unit: update
@mayday-command/api:test:unit: ✓ saves the change without touching tickets when the department stays active (9 ms)
@mayday-command/api:test:unit: ✓ releases its active tickets when it is retired, logging the archive and any unassignment (27 ms)
@mayday-command/api:test:unit: ✓ does not release tickets again for a department that was already retired (4 ms)
@mayday-command/api:test:unit: ✓ returns 404 for a missing department (10 ms)
@mayday-command/api:test:unit: PASS tests/unit/cron/cron.service.test.ts
@mayday-command/api:test:unit: CronService
@mayday-command/api:test:unit: ✓ registers the ticket timers to run every hour, on the hour (999 ms)
@mayday-command/api:test:unit: ✓ hands the work to the ticket service (50 ms)
@mayday-command/api:test:unit: ✓ registers the failed email job cleanup to run daily at 3 AM (50 ms)
@mayday-command/api:test:unit: ✓ hands the cleanup to the message-queue service (38 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: RUNS tests/unit/openapi.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/ticket/ticket-changes.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.docs.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/email/email.processor.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/utils/strategy/AccessTokenStrategy.strategy.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/app.setup.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/mfa/mfa.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/department/department.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/department/department.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/email/email.service.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/account/account.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/invitation/invitation.controller.test.ts
@mayday-command/api:test:unit: RUNS tests/unit/cron/cron.service.test.ts
@mayday-command/portal:test:unit: PASS tests/unit/pages/register.test.tsx
@mayday-command/portal:test:unit: RegisterPage
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders the public template (38 ms)
@mayday-command/portal:test:unit: ✓ renders the Register heading (9 ms)
@mayday-command/portal:test:unit: ✓ renders the register form (5 ms)
@mayday-command/portal:test:unit: ✓ does not render the spinner by default (9 ms)
@mayday-command/portal:test:unit: ✓ passes no invitation token or email by default (7 ms)
@mayday-command/portal:test:unit: ✓ passes the invitation token and email from the URL through to the form (9 ms)
@mayday-command/portal:test:unit: ✓ passes the invitation token with no email when the URL has none (6 ms)
@mayday-command/portal:test:unit: handleFormSubmit
@mayday-command/portal:test:unit: ✓ shows the spinner when the form is submitted (11 ms)
@mayday-command/portal:test:unit: handleFormResponseReceived
@mayday-command/portal:test:unit: ✓ hides the spinner when a form response is received (11 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/organisms/main.menu.test.tsx
@mayday-command/portal:test:unit: MainMenu
@mayday-command/portal:test:unit: ✓ gives a customer the dashboard, organizations and one tickets link (208 ms)
@mayday-command/portal:test:unit: ✓ gives a platform:admin a Tickets group with all, department and my tickets (68 ms)
@mayday-command/portal:test:unit: ✓ gives a platform:agent a Tickets group with all, department and my tickets (56 ms)
@mayday-command/portal:test:unit: ✓ does not highlight All Tickets on /ticket/department (35 ms)
@mayday-command/portal:test:unit: ✓ does not highlight All Tickets on /ticket/mine (28 ms)
@mayday-command/portal:test:unit: ✓ highlights only /ticket/department on its page (26 ms)
@mayday-command/portal:test:unit: ✓ highlights only /ticket/mine on its page (28 ms)
@mayday-command/portal:test:unit: ✓ highlights All Tickets on a ticket page of its own (19 ms)
@mayday-command/portal:test:unit: ✓ gives the customer links before the account is known (9 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:uni PASS tests/unit/account/account.controller.test.ts
@mayday-command/api:test:unit: AccountController
@mayday-command/api:test:unit: ✓ accountReadAll delegates to accountService.readAll (276 ms)
@mayday-command/api:test:unit: ✓ accountRetrieve delegates to accountService.get (22 ms)
@mayday-command/api:test:unit: ✓ accountActivate delegates to accountService.activate with the caller as performedBy (11 ms)
@mayday-command/api:test:unit: ✓ accountDeactivate delegates to accountService.deactivate with the caller as performedBy (32 ms)
@mayday-command/api:test:unit: ✓ accountAdminSearch delegates to accountService.adminSearch with the query params (20 ms)
@mayday-command/api:test:unit: ✓ accountAdminReadOne delegates to accountService.adminFindOne (7 ms)
@mayday-command/api:test:unit: ✓ accountAdminActivate delegates to accountService.activate with the admin as performedBy (24 ms)
@mayday-command/api:test:unit: ✓ accountAdminDeactivate delegates to accountService.deactivate with the admin as performedBy (5 ms)
@mayday-command/api:test:unit: ✓ accountLogin delegates to accountService.login (15 ms)
@mayday-command/api:test:unit: ✓ accountLogout delegates to accountService.logout (5 ms)
@mayday-command/api:test:unit: ✓ accountPasswordChange passes the logged-in account along with the change (14 ms)
@mayday-command/api:test:unit: ✓ accountPasswordForgot delegates to accountService.passwordForgot (4 ms)
@mayday-command/api:test:unit: ✓ accountPasswordReset delegates to accountService.passwordReset (7 ms)
@mayday-command/api:test:unit: ✓ accountRegister delegates to accountService.register (5 ms)
@mayday-command/api:test:unit: ✓ accountUpdateSettings passes the logged-in account along with the update (24 ms)
@mayday-command/api:test:unit: ✓ accountSetupAdminStatus reports whether first-admin setup is still needed (5 ms)
@mayday-command/api:test:unit: ✓ accountSetupAdmin delegates to accountService.setupAdmin with the response, to set the session cookie (24 ms)
@mayday-command/api:test:unit: ✓ accountAdminChangeRole is platform:admin only and passes the new role to the service (5 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/email/email.processor.test.ts
@mayday-command/api:test:unit: EmailProcessor
@mayday-command/api:test:unit: ✓ sends a invitation job through the email service (168 ms)
@mayday-command/api:test:unit: ✓ sends a mfa-code job through the email service (12 ms)
@mayday-command/api:test:unit: ✓ sends a password-changed job through the email service (4 ms)
@mayday-command/api:test:unit: ✓ sends a password-reset job through the email service (9 ms)
@mayday-command/api:test:unit: ✓ sends a ticket-received job through the email service (4 ms)
@mayday-command/api:test:unit: ✓ sends a ticket-reply job through the email service (10 ms)
@mayday-command/api:test:unit: ✓ sends a ticket-staff-alert job through the email service (3 ms)
@mayday-command/api:test:unit: ✓ sends a ticket-status job through the email service (3 ms)
@mayday-command/api:test:unit: ✓ sends a verification job through the email service (6 ms)
@mayday-command/api:test:unit: ✓ sends a welcome job through the email service (3 ms)
@mayday-command/api:test:unit: ✓ reports the job as completed, without the recipient, since results are stored with the job (3 ms)
@mayday-command/api:test:unit: ✓ refuses a job name it does not know, so it fails instead of silently doing nothing (17 ms)
@mayday-command/api:test:unit: ✓ logs a failed job by name, ID and attempt, never with its data (4 ms)
@mayday-command/api:test:unit: ✓ passes a sending failure back to the queue, so it retries the job (4 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/app.docs.test.ts
@mayday-command/api:test:unit: wrapDataResponses
@mayday-command/api:test:unit: ✓ wraps a success response body in data (3 ms)
@mayday-command/api:test:unit: ✓ wraps an array body as one data value (9 ms)
@mayday-command/api:test:unit: ✓ gives a success response with no documented body an optional data value of any shape (1 ms)
@mayday-command/api:test:unit: ✓ keeps the other media types of a response (1 ms)
@mayday-command/api:test:unit: ✓ leaves 204 and error responses unwrapped (1 ms)
@mayday-command/api:test:unit: ✓ leaves a referenced response alone
@mayday-command/api:test:unit: ✓ does not wrap a body twice (1 ms)
@mayday-command/api:test:unit: ✓ does not wrap a response with no documented body twice (1 ms)
@mayday-command/api:test:unit: ✓ wraps every method of every path and skips path items that have no operation (1 ms)
@mayday-command/api:test:unit: configureDocs
@mayday-command/api:test:unit: ✓ serves the interactive docs at /docs (63 ms)
@mayday-command/api:test:unit: ✓ serves the OpenAPI document at /docs-json (9 ms)
@mayday-command/api:test:unit: ✓ does not serve a YAML copy (6 ms)
@mayday-command/api:test:unit: buildDocument
@mayday-command/api:test:unit: ✓ names the API and takes the version from the API package (1 ms)
@mayday-command/api:test:unit: ✓ defines the login cookie as the one security scheme
@mayday-command/api:test:unit: ✓ wraps documented, array and undocumented success bodies in data (1 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/app.setup.test.ts
@mayday-command/api:test:unit: configureApp
@mayday-command/api:test:unit: ✓ wraps responses in data and drops body fields the DTO does not declare (98 ms)
@mayday-command/api:test:unit: ✓ rejects a body that fails validation (12 ms)
@mayday-command/api:test:unit: ✓ parses cookies (19 ms)
@mayday-command/api:test:unit: ✓ accepts a form posted by the portal (8 ms)
@mayday-command/api:test:unit: ✓ rejects a form posted by another site (7 ms)
@mayday-command/api:test:unit: ✓ rejects a form posted by a subdomain that is not the portal (5 ms)
@mayday-command/api:test:unit: ✓ rejects a form posted by another site, from a browser without Sec-Fetch-Site (4 ms)
@mayday-command/api:test:unit: ✓ rejects a form posted by localhost when the portal is elsewhere (3 ms)
@mayday-command/api:test:unit: ✓ accepts a post to the API from its own origin, as the API docs page sends (16 ms)
@mayday-command/api:test:unit: ✓ sends the security headers and does not name the framework (5 ms)
@mayday-command/api:test:unit: ✓ takes the client IP from two proxies back, ignoring a spoofed leading entry (5 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/mfa/mfa.controller.test.ts
@mayday-command/api:test:unit: MFAController
@mayday-command/api:test:unit: ✓ mfaResend delegates to the service (178 ms)
@mayday-command/api:test:unit: ✓ mfaVerify passes the request and response through so the service can set the cookie (4 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/utils/strategy/AccessTokenStrategy.strategy.test.ts
@mayday-command/api:test:unit: AccessTokenStrategy
@mayday-command/api:test:unit: jwtFromRequest extractor
@mayday-command/api:test:unit: ✓ decrypts the token from the COOKIE_NAME cookie (7 ms)
@mayday-command/api:test:unit: ✓ returns null when the cookie is not an encrypted token
@mayday-command/api:test:unit: ✓ returns null, without logging, when the cookie is missing
@mayday-command/api:test:unit: validate
@mayday-command/api:test:unit: ✓ looks the account up by the token account ID and returns it when the account is active (1 ms)
@mayday-command/api:test:unit: ✓ answers 401 "Invalid session." when no account has the token account ID (18 ms)
@mayday-command/api:test:unit: ✓ throws UnauthorizedException when the account is deactivated (1 ms)
@mayday-command/api:test:unit: ✓ answers 401 for a token of another type, without looking up the account (8 ms)
@mayday-command/api:test:unit: after a password change
@mayday-command/api:test:unit: ✓ refuses a session issued before the change (401) (1 ms)
@mayday-command/api:test:unit: ✓ accepts the session issued in the same second as the change (2 ms)
@mayday-command/api:test:unit: ✓ accepts a session issued after the change (1 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/invitation/invitation.controller.test.ts
@mayday-command/api:test:unit: InvitationController
@mayday-command/api:test:unit: ✓ invitationCreateOrganizationScoped is open to the organization's admins and to platform staff (5 ms)
@mayday-command/api:test:unit: ✓ invitationReadOrganizationAll is open to the organization's admins and to platform staff (18 ms)
@mayday-command/api:test:unit: invitationCreateOrganizationScoped
@mayday-command/api:test:unit: ✓ creates an organization-scoped invitation (507 ms)
@mayday-command/api:test:unit: invitationCreatePlatform
@mayday-command/api:test:unit: ✓ creates a platform invitation with no organization (6 ms)
@mayday-command/api:test:unit: invitationPreview
@mayday-command/api:test:unit: ✓ returns the invitation preview for the token (4 ms)
@mayday-command/api:test:unit: invitationAccept
@mayday-command/api:test:unit: ✓ accepts the invitation for the authenticated account (36 ms)
@mayday-command/api:test:unit: invitationDecline
@mayday-command/api:test:unit: ✓ declines the invitation for the token (6 ms)
@mayday-command/api:test:unit: invitationReadOrganizationAll
@mayday-command/api:test:unit: ✓ returns the pending invitation list for the organization (6 ms)
@mayday-command/api:test:unit: invitationReadAccountAll
@mayday-command/api:test:unit: ✓ returns the signed-in account's own pending invitations (4 ms)
@mayday-command/api:test:unit: invitationAcceptByID
@mayday-command/api:test:unit: ✓ accepts the invitation by id for the authenticated account (25 ms)
@mayday-command/api:test:unit: invitationDeclineByID
@mayday-command/api:test:unit: ✓ declines the invitation by id for the authenticated account (4 ms)
@mayday-command/api:test:unit: invitationRevokeOne
@mayday-command/api:test:unit: ✓ revokes the invitation for the authenticated account (30 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/department/department.controller.test.ts
@mayday-command/api:test:unit: DepartmentController
@mayday-command/api:test:unit: ✓ departmentAddMember is for platform admins only (395 ms)
@mayday-command/api:test:unit: ✓ departmentCreateOne is for platform admins only (18 ms)
@mayday-command/api:test:unit: ✓ departmentRemoveMember is for platform admins only (91 ms)
@mayday-command/api:test:unit: ✓ departmentUpdateOne is for platform admins only (8 ms)
@mayday-command/api:test:unit: ✓ departmentReadMine is for platform admins and agents (41 ms)
@mayday-command/api:test:unit: ✓ departmentReadOne is for platform admins and agents (4 ms)
@mayday-command/api:test:unit: ✓ departmentReadAll is open to every role (17 ms)
@mayday-command/api:test:unit: ✓ passes the body to create and the ID to read one (5 ms)
@mayday-command/api:test:unit: ✓ passes the member from the body, and the signed-in admin for removal (22 ms)
@mayday-command/api:test:unit: ✓ passes the signed-in admin through an update, for any tickets a retirement releases (5 ms)
@mayday-command/api:test:unit: ✓ passes the signed-in account to the list, which decides whether inactive ones show (19 ms)
@mayday-command/api:test:unit: ✓ passes the signed-in account to the list of its own departments (5 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/email/email.service.test.ts
@mayday-command/api:test:unit: EmailService
@mayday-command/api:test:unit: queue
@mayday-command/api:test:unit: ✓ adds the job to the email queue under its name, with its payload (338 ms)
@mayday-command/api:test:unit: recipient
@mayday-command/api:test:unit: ✓ addresses an account by its email and full name (7 ms)
@mayday-command/api:test:unit: send
@mayday-command/api:test:unit: ✓ sends an invitation, to the address alone when the invitee has no name yet (29 ms)
@mayday-command/api:test:unit: ✓ describes the organization:admin role in words, never as its raw value (14 ms)
@mayday-command/api:test:unit: ✓ describes the organization:member role in words, never as its raw value (5 ms)
@mayday-command/api:test:unit: ✓ describes the platform:admin role in words, never as its raw value (32 ms)
@mayday-command/api:test:unit: ✓ describes the platform:agent role in words, never as its raw value (36 ms)
@mayday-command/api:test:unit: ✓ sends a sign-in code with no link (23 ms)
@mayday-command/api:test:unit: ✓ sends the password-changed notice (66 ms)
@mayday-command/api:test:unit: ✓ sends a password reset link with the token in the query string (10 ms)
@mayday-command/api:test:unit: ✓ sends a ticket receipt with a link to the ticket and no message text (34 ms)
@mayday-command/api:test:unit: ✓ names the staff member in the receipt when they opened the ticket for the requester (6 ms)
@mayday-command/api:test:unit: ✓ sends a ticket reply notice with the author and a link, and no message text (31 ms)
@mayday-command/api:test:unit: ✓ sends a staff alert for assigned, with the person behind it and a link (5 ms)
@mayday-command/api:test:unit: ✓ sends a staff alert for customer-reply, with the person behind it and a link (10 ms)
@mayday-command/api:test:unit: ✓ sends a staff alert for new-ticket, with the person behind it and a link (4 ms)
@mayday-command/api:test:unit: ✓ sends a resolved ticket notice (automatic: false) with the days the timer allows (22 ms)
@mayday-command/api:test:unit: ✓ sends a closed ticket notice (automatic: false) with the days the timer allows (5 ms)
@mayday-command/api:test:unit: ✓ sends a closed ticket notice (automatic: true) with the days the timer allows (30 ms)
@mayday-command/api:test:unit: ✓ sends the verification code and link (8 ms)
@mayday-command/api:test:unit: ✓ sends the welcome email with a link to sign in (19 ms)
@mayday-command/api:test:unit: ✓ encodes a token so it survives the query string (6 ms)
@mayday-command/api:test:unit: ✓ states the time actually left when a queued email is sent late (18 ms)
@mayday-command/api:test:unit: ✓ passes a mail server error straight back, so the queue retries the job (5 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/ticket/ticket.service.test.ts (39.677 s)
@mayday-command/api:test:unit: TicketService
@mayday-command/api:test:unit: create
@mayday-command/api:test:unit: ✓ creates a customer ticket with them as requester, keeping the priority and type they chose (806 ms)
@mayday-command/api:test:unit: ✓ drops a customer's requester, assignee and tags instead of refusing the ticket (14 ms)
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/organisms/ticket.list.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/admin/tags/[id].test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/templates/content-archive.template.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/utils/onboarding/steps.test.ts
@mayday-command/portal:test:unit: RUNS tests/unit/components/templates/account.template.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/organization/logo.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/organization/details.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/account/role.molecule.test.tsx
@mayday-command/portal:test:uni ✓ passes the saved ticket, its requester and the creator on, so the requester's receipt is sent (26 ms)
@mayday-command/api:test:unit: ✓ passes the assignee on when staff open the ticket assigned, and the requester they named (8 ms)
@mayday-command/api:test:unit: ✓ asks for the fields the emails need when it looks up the requester and the assignee (25 ms)
@mayday-command/api:test:unit: ✓ sends no email when the ticket cannot be saved (33 ms)
@mayday-command/api:test:unit: ✓ deletes the stored attachments again when the ticket cannot be saved (24 ms)
@mayday-command/api:test:unit: ✓ deletes the attachments already stored when a later one is refused (62 ms)
@mayday-command/api:test:unit: readAll
@mayday-command/api:test:unit: ✓ scopes an organization member to tickets they requested in their organizations (13 ms)
@mayday-command/api:test:unit: ✓ scopes an organization admin to every ticket in their organizations (8 ms)
@mayday-command/api:test:unit: ✓ scopes each organization by the role held there (5 ms)
@mayday-command/api:test:unit: ✓ returns an empty page, without querying, for a customer in no organization (46 ms)
@mayday-command/api:test:unit: ✓ does not scope platform staff (5 ms)
@mayday-command/api:test:unit: ✓ pages 25 at a time by default and at most 100, most recently active first (33 ms)
@mayday-command/api:test:unit: ✓ filters by one status (5 ms)
@mayday-command/api:test:unit: ✓ filters by active to leave out closed and locked tickets (20 ms)
@mayday-command/api:test:unit: ✓ filters by unassigned, mine, or an agent (21 ms)
@mayday-command/api:test:unit: ✓ refuses an assignee filter that is none of those (400) (6 ms)
@mayday-command/api:test:unit: ✓ filters by one department (20 ms)
@mayday-command/api:test:unit: ✓ refuses a department filter that is neither mine nor a department ID (400) (5 ms)
@mayday-command/api:test:unit: ✓ filters by all of the account's active departments for mine (18 ms)
@mayday-command/api:test:unit: ✓ returns an empty page, without querying tickets, for mine when the account is in no department (30 ms)
@mayday-command/api:test:unit: ✓ filters by tag for staff, and ignores the tag filter for customers (6 ms)
@mayday-command/api:test:unit: readOne
@mayday-command/api:test:unit: ✓ hides internal notes, tags and tag events from a customer (18 ms)
@mayday-command/api:test:unit: ✓ shows staff everything, including the tags (5 ms)
@mayday-command/api:test:unit: ✓ names the people and departments in account and department events, with one query each (15 ms)
@mayday-command/api:test:unit: ✓ looks nothing up when no event holds an ID (13 ms)
@mayday-command/api:test:unit: ✓ answers another member's ticket with the same 404 as a missing one (6 ms)
@mayday-command/api:test:unit: ✓ lets an organization admin see any ticket in their organization (27 ms)
@mayday-command/api:test:unit: ✓ answers a missing ticket with 404 (5 ms)
@mayday-command/api:test:unit: addMessage
@mayday-command/api:test:unit: ✓ reopens a ticket the customer was waiting on when they reply (25 ms)
@mayday-command/api:test:unit: ✓ reopens a resolved ticket when the customer replies (17 ms)
@mayday-command/api:test:unit: ✓ reopens a closed ticket when the customer replies (6 ms)
@mayday-command/api:test:unit: ✓ leaves the status alone on a staff reply, and only touches the ticket's activity time (18 ms)
@mayday-command/api:test:unit: ✓ lets staff write an internal note (6 ms)
@mayday-command/api:test:unit: ✓ refuses a customer's reply in a deactivated organization, and lets staff reply (403) (10 ms)
@mayday-command/api:test:unit: ✓ refuses an internal note from a customer (403) (9 ms)
@mayday-command/api:test:unit: ✓ refuses a reply from a customer on a locked ticket (409) (13 ms)
@mayday-command/api:test:unit: ✓ refuses a reply from staff on a locked ticket (409) (6 ms)
@mayday-command/api:test:unit: ✓ deletes the stored attachments again when the reply cannot be saved (8 ms)
@mayday-command/api:test:unit: emails
@mayday-command/api:test:unit: ✓ loads the people to email with the fields the ticket views leave out, then tells the requester about a staff reply (34 ms)
@mayday-command/api:test:unit: ✓ passes a customer reply on with the assignee (25 ms)
@mayday-command/api:test:unit: ✓ leaves the assignee out when the customer reply reopened the ticket and cleared the assignment (6 ms)
@mayday-command/api:test:unit: ✓ looks nobody up and emails nobody for an internal note (27 ms)
@mayday-command/api:test:unit: ✓ sends no email when the reply cannot be saved (27 ms)
@mayday-command/api:test:unit: ✓ leaves the requester out once they have been removed from the organization (10 ms)
@mayday-command/api:test:unit: ✓ sends no email when the requester can no longer be found (9 ms)
@mayday-command/api:test:unit: update
@mayday-command/api:test:unit: ✓ refuses a customer's change in a deactivated organization (403) (15 ms)
@mayday-command/api:test:unit: ✓ lets a customer change the priority, and drops the staff-only fields they send (10 ms)
@mayday-command/api:test:unit: ✓ lets a customer close an open ticket (10 ms)
@mayday-command/api:test:unit: ✓ lets a customer reopen a resolved ticket (11 ms)
@mayday-command/api:test:unit: ✓ lets a customer reopen a closed ticket (23 ms)
@mayday-command/api:test:unit: ✓ refuses a customer moving a ticket to testing (403) (16 ms)
@mayday-command/api:test:unit: ✓ refuses a customer moving a ticket to blocked (403) (7 ms)
@mayday-command/api:test:unit: ✓ refuses a customer moving a ticket to locked (403) (23 ms)
@mayday-command/api:test:unit: ✓ refuses any customer change to a locked ticket (409) (19 ms)
@mayday-command/api:test:unit: ✓ lets staff unlock a ticket by setting it back to closed (17 ms)
@mayday-command/api:test:unit: ✓ refuses staff assigning an agent outside the ticket's department (400) (37 ms)
@mayday-command/api:test:unit: ✓ refuses assigning a ticket to an account that is not platform staff (400) (7 ms)
@mayday-command/api:test:unit: ✓ replaces the tags with the given set, adding and removing the difference (7 ms)
@mayday-command/api:test:unit: ✓ returns 404 when a tag does not exist (5 ms)
@mayday-command/api:test:unit: emails
@mayday-command/api:test:unit: ✓ alerts the new assignee, passing the ticket with them on it (11 ms)
@mayday-command/api:test:unit: ✓ passes the assignment on even when staff assign it to themselves, for the service to skip (10 ms)
@mayday-command/api:test:unit: ✓ tells the requester when staff move the ticket to closed (9 ms)
@mayday-command/api:test:unit: ✓ tells the requester when staff move the ticket to resolved (12 ms)
@mayday-command/api:test:unit: ✓ passes a customer closing their own ticket on, for the service to skip (10 ms)
@mayday-command/api:test:unit: ✓ looks nobody up and emails nobody when staff move the ticket to blocked (16 ms)
@mayday-command/api:test:unit: ✓ looks nobody up and emails nobody when staff move the ticket to open (123 ms)
@mayday-command/api:test:unit: ✓ looks nobody up and emails nobody when staff move the ticket to pending (28 ms)
@mayday-command/api:test:unit: ✓ looks nobody up and emails nobody when staff move the ticket to testing (5 ms)
@mayday-command/api:test:unit: ✓ says nothing when the ticket already has that status (32 ms)
@mayday-command/api:test:unit: ✓ says nothing when staff unlock a locked ticket (32 ms)
@mayday-command/api:test:unit: ✓ says nothing when the ticket is unassigned, or the assignee is unchanged (5 ms)
@mayday-command/api:test:unit: ✓ does not alert an assignee that reopening the ticket cleared (20 ms)
@mayday-command/api:test:unit: ✓ says nothing about a change that sends no email, and looks nobody up (6 ms)
@mayday-command/api:test:unit: ✓ sends no email when the change cannot be saved (6 ms)
@mayday-command/api:test:unit: ✓ sends no email when the requester can no longer be found (5 ms)
@mayday-command/api:test:unit: reopening a closed ticket whose assignment is no longer valid
@mayday-command/api:test:unit: ✓ clears a retired department and its agent, logging the archive (24 ms)
@mayday-command/api:test:unit: ✓ clears only the agent when they have left the department (25 ms)
@mayday-command/api:test:unit: ✓ keeps an assignment that is still valid (7 ms)
@mayday-command/api:test:unit: ✓ does not check the assignment when moving between active statuses (20 ms)
@mayday-command/api:test:unit: applyTimers
@mayday-command/api:test:unit: ✓ does nothing when another instance holds the lock (6 ms)
@mayday-command/api:test:unit: ✓ takes the lock without waiting for it (29 ms)
@mayday-command/api:test:unit: ✓ moves each overdue ticket on, as a system change (8 ms)
@mayday-command/api:test:unit: ✓ only picks tickets that have sat in each status past its limit (11 ms)
@mayday-command/api:test:unit: emails
@mayday-command/api:test:unit: ✓ says nothing to a requester who has since left the organization (5 ms)
@mayday-command/api:test:unit: ✓ tells the requester of each ticket the sweep closed, as a system change (28 ms)
@mayday-command/api:test:unit: ✓ says nothing about tickets the sweep locked, and looks nobody up when it closed none (5 ms)
@mayday-command/api:test:unit: ✓ sends nothing when another instance holds the lock (24 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/openapi.test.ts (40.266 s)
@mayday-command/api:test:unit: docs/openapi.json
@mayday-command/api:test:unit: ✓ has every route of the API and no other, so run `npm run docs:generate` after changing a route (14 ms)
@mayday-command/api:test:unit: ✓ gives every operation a tag (1 ms)
@mayday-command/api:test:unit: ✓ defines the login cookie as its one security scheme (1 ms)
@mayday-command/api:test:unit: ✓ wraps the body of every success response in data (2 ms)
@mayday-command/api:test:unit: ✓ leaves the columns the serializer excludes out of the Account schema (7 ms)
@mayday-command/api:test:unit: ✓ leaves the columns the serializer excludes out of the Asset schema (1 ms)
@mayday-command/api:test:unit: ✓ documents only the fields DepartmentUpdateDTO accepts (1 ms)
@mayday-command/api:test:unit: ✓ documents only the fields OrganizationUpdateDTO accepts
@mayday-command/api:test:unit: ✓ documents only the fields TagUpdateDTO accepts (1 ms)
@mayday-command/api:test:unit: ✓ refers only to schemas it defines (3 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/components/templates/account.template.test.tsx
@mayday-command/portal:test:unit: AccountTemplate
@mayday-command/portal:test:unit: ✓ wraps the content in the portal frame, with the heading (165 ms)
@mayday-command/portal:test:unit: ✓ links Account to /account (72 ms)
@mayday-command/portal:test:unit: ✓ links Security to /account/security (101 ms)
@mayday-command/portal:test:unit: ✓ links Invites to /account/invites (86 ms)
@mayday-command/portal:test:unit: ✓ links Settings to /account/settings (56 ms)
@mayday-command/portal:test:unit: ✓ links Notifications to /account/notifications (47 ms)
@mayday-command/portal:test:unit: ✓ marks only the current section as the current page (59 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/organisms/ticket.list.test.tsx (28.068 s)
@mayday-command/portal:test:unit: TicketList
@mayday-command/portal:test:unit: loading tickets
@mayday-command/portal:test:unit: ✓ shows each ticket in a row, with dashes where nobody is named (1632 ms)
@mayday-command/portal:test:unit: ✓ adds a department column in the department view, with a dash where there is none (559 ms)
@mayday-command/portal:test:unit: ✓ says it is loading until the answer arrives (158 ms)
@mayday-command/portal:test:unit: ✓ says when no ticket matches (179 ms)
@mayday-command/portal:test:unit: ✓ links to the create page (206 ms)
@mayday-command/portal:test:unit: ✓ shows an error, and no empty message, when the load fails (276 ms)
@mayday-command/portal:test:unit: views
@mayday-command/portal:test:unit: ✓ starts the all view with no filters, titled Tickets (464 ms)
@mayday-command/portal:test:unit: ✓ starts the department view with active tickets of my departments, titled Department Tickets (485 ms)
@mayday-command/portal:test:unit: my tickets view
@mayday-command/portal:test:unit: ✓ starts with my active tickets, titled My Tickets, and puts them back with Reset (702 ms)
@mayday-command/portal:test:unit: ✓ leaves out the assignee filter and column, which would only ever show me (434 ms)
@mayday-command/portal:test:unit: department filter
@mayday-command/portal:test:unit: ✓ offers all my departments and each of mine to staff in the department view (1117 ms)
@mayday-command/portal:test:unit: ✓ is not offered in the all view (263 ms)
@mayday-command/portal:test:unit: ✓ is not offered to customers, who belong to no department (6 ms)
@mayday-command/portal:test:unit: ✓ carries on without the department list when it fails to load (280 ms)
@mayday-command/portal:test:unit: filters
@mayday-command/portal:test:unit: ✓ offers customers only search, status, priority and type (327 ms)
@mayday-command/portal:test:unit: ✓ searches with every filter staff set, and clears one by choosing Any (2343 ms)
@mayday-command/portal:test:unit: ✓ offers Active among the statuses, to every role, and searches with it (668 ms)
@mayday-command/portal:test:unit: ✓ carries on without the organization and tag filters when their lists fail to load (377 ms)
@mayday-command/portal:test:unit: empty states
@mayday-command/portal:test:unit: ✓ tells a staff member in no department so, in the department view (165 ms)
@mayday-command/portal:test:unit: ✓ says no tickets match, not that they are in no department, when they are in one (206 ms)
@mayday-command/portal:test:unit: ✓ does not claim they are in no department when the department list fails to load (120 ms)
@mayday-command/portal:test:unit: ✓ never says they are in no department in the all view (142 ms)
@mayday-command/portal:test:unit: ✓ shows a customer a notice instead of the department list, and asks for nothing (41 ms)
@mayday-command/portal:test:unit: ✓ shows a customer a notice instead of my tickets, and asks for nothing (24 ms)
@mayday-command/portal:test:unit: reset
@mayday-command/portal:test:unit: ✓ puts the all view back to no filters and searches again (1052 ms)
@mayday-command/portal:test:unit: ✓ puts the department view back to active tickets of all my departments (559 ms)
@mayday-command/portal:test:unit: paging
@mayday-command/portal:test:unit: ✓ moves forward and back with the filters last searched, disabling the button at each end (492 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/organization/details.molecule.test.tsx
@mayday-command/portal:test:unit: OrganizationDetailsForm
@mayday-command/portal:test:unit: when not editable
@mayday-command/portal:test:unit: ✓ renders the name field disabled with no submit button (64 ms)
@mayday-command/portal:test:unit: when editable
@mayday-command/portal:test:unit: ✓ renders an editable name field and the submit button (201 ms)
@mayday-command/portal:test:unit: ✓ does not render an alert by default (30 ms)
@mayday-command/portal:test:unit: ✓ submits the updated name and calls onFormSubmit (84 ms)
@mayday-command/portal:test:unit: ✓ schedules a page reload after a successful update (71 ms)
@mayday-command/portal:test:unit: ✓ shows the error alert and calls onFormResponseReceived on failure (60 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:uni PASS tests/unit/ticket/ticket-changes.test.ts
@mayday-command/api:test:unit: TicketChanges
@mayday-command/api:test:unit: ✓ records each change with its before and after values, and updates the row once (69 ms)
@mayday-command/api:test:unit: ✓ puts the actor and ticket on every event (2 ms)
@mayday-command/api:test:unit: ✓ records a null actor for a system change (2 ms)
@mayday-command/api:test:unit: ✓ writes no event for a value the ticket already has (2 ms)
@mayday-command/api:test:unit: ✓ only touches updatedOn when nothing on the row changed, so a reply alone counts as activity (2 ms)
@mayday-command/api:test:unit: ✓ clears the department and assignee with null, recording what they were (2 ms)
@mayday-command/api:test:unit: ✓ tracks the department and assignee as changed so far (29 ms)
@mayday-command/api:test:unit: ✓ links and unlinks tags, recording each tag by its slug (2 ms)
@mayday-command/api:test:unit: ✓ leaves the tag join table alone when no tags changed (1 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/organization/organization.dto.test.ts
@mayday-command/api:test:unit: OrganizationUpdateDTO
@mayday-command/api:test:unit: ✓ keeps the name and strips id, isActive and logo from an update body (27 ms)
@mayday-command/api:test:unit: OrganizationCreateDTO
@mayday-command/api:test:unit: ✓ keeps the name and strips id, isActive and logo from a create body (1 ms)
@mayday-command/api:test:unit: ✓ requires a name (400) (10 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/ticket/ticket.dto.test.ts
@mayday-command/api:test:unit: TicketCreateDTO
@mayday-command/api:test:unit: ✓ keeps the ticket fields and strips anything else (9 ms)
@mayday-command/api:test:unit: ✓ accepts one tag, sent as text (1 ms)
@mayday-command/api:test:unit: ✓ accepts several tags, sent as a list (1 ms)
@mayday-command/api:test:unit: ✓ refuses a missing subject (400) (8 ms)
@mayday-command/api:test:unit: ✓ refuses a missing first message (400) (1 ms)
@mayday-command/api:test:unit: ✓ refuses an organization ID that is not a UUID (400) (1 ms)
@mayday-command/api:test:unit: ✓ refuses an unknown type (400) (1 ms)
@mayday-command/api:test:unit: ✓ refuses an unknown priority (400) (1 ms)
@mayday-command/api:test:unit: ✓ refuses a tag ID that is not a UUID (400) (1 ms)
@mayday-command/api:test:unit: TicketUpdateDTO
@mayday-command/api:test:unit: ✓ keeps the editable fields and strips the rest (2 ms)
@mayday-command/api:test:unit: ✓ accepts null to clear the department and assignee
@mayday-command/api:test:unit: ✓ refuses an unknown status (400) (102 ms)
@mayday-command/api:test:unit: ✓ refuses tags that are not a list (400) (1 ms)
@mayday-command/api:test:unit: ✓ refuses a tag ID that is not a UUID (400) (1 ms)
@mayday-command/api:test:unit: TicketMessageDTO
@mayday-command/api:test:unit: ✓ accepts the text form of a boolean, as form data sends it (1 ms)
@mayday-command/api:test:unit: ✓ refuses an empty reply (400) (1 ms)
@mayday-command/api:test:unit: ✓ refuses an internal flag that is not a boolean (400) (1 ms)
@mayday-command/api:test:unit: TicketQueryDTO
@mayday-command/api:test:unit: ✓ keeps the known filters and strips anything else (2 ms)
@mayday-command/api:test:unit: ✓ accepts mine as a department
@mayday-command/api:test:unit: ✓ accepts active as a status (1 ms)
@mayday-command/api:test:unit: ✓ refuses a page that is not a number (400) (11 ms)
@mayday-command/api:test:unit: ✓ refuses an unknown status (400) (1 ms)
@mayday-command/api:test:unit: ✓ refuses a department ID that is not text (400) (2 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/membership/membership-copy.service.test.ts
@mayday-command/api:test:unit: MembershipCopyService
@mayday-command/api:test:unit: ✓ locks, copies the memberships, clears organization roles, then renames the old table (343 ms)
@mayday-command/api:test:unit: ✓ does nothing once the old table is gone, so a restart cannot restore removed members (5 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/database/excluded-fields.test.ts
@mayday-command/api:test:unit: Account
@mayday-command/api:test:unit: ✓ excludes at least one column from responses (2 ms)
@mayday-command/api:test:unit: ✓ hides from the API docs exactly the columns the serializer excludes (1 ms)
@mayday-command/api:test:unit: Asset
@mayday-command/api:test:unit: ✓ excludes at least one column from responses (1 ms)
@mayday-command/api:test:unit: ✓ hides from the API docs exactly the columns the serializer excludes
@mayday-command/api:test:unit: MFAChallenge
@mayday-command/api:test:unit: ✓ excludes at least one column from responses (1 ms)
@mayday-command/api:test:unit: ✓ hides from the API docs exactly the columns the serializer excludes
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/mfa/mfa-challenge.serialization.test.ts
@mayday-command/api:test:unit: MFAChallenge serialization
@mayday-command/api:test:unit: ✓ never serializes the stored code hash (7 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/account/account.serialization.test.ts
@mayday-command/api:test:unit: Account serialization
@mayday-command/api:test:unit: ✓ keeps the password and one-time passcode challenge out of a serialized account (9 ms)
@mayday-command/api:test:unit: ✓ also strips them from an account nested in a response object, as register returns it (13 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/assets/asset.serialization.test.ts
@mayday-command/api:test:unit: Asset serialization
@mayday-command/api:test:unit: ✓ never serializes the storage key, so clients only reach files through signed links (7 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/tag/tag.dto.test.ts
@mayday-command/api:test:unit: TagCreateDTO
@mayday-command/api:test:unit: ✓ keeps the slug and label, and strips anything else (24 ms)
@mayday-command/api:test:unit: ✓ refuses the slug "Needs-Parts" (400) (10 ms)
@mayday-command/api:test:unit: ✓ refuses the slug "needs parts" (400) (2 ms)
@mayday-command/api:test:unit: ✓ refuses the slug "needs_parts" (400) (1 ms)
@mayday-command/api:test:unit: ✓ refuses the slug "" (400) (1 ms)
@mayday-command/api:test:unit: TagUpdateDTO
@mayday-command/api:test:unit: ✓ keeps the slug and label, and strips the id (2 ms)
@mayday-command/api:test:unit: ✓ checks the slug format on update too (400) (1 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/message-queue/mq.service.test.ts
@mayday-command/api:test:unit: MessageQueueService
@mayday-command/api:test:unit: getFailedJobs
@mayday-command/api:test:unit: ✓ summarizes each failed job without its data, which holds codes and tokens (254 ms)
@mayday-command/api:test:unit: ✓ lets a queue error through to the exception filters unchanged (37 ms)
@mayday-command/api:test:unit: getQueueStats
@mayday-command/api:test:unit: ✓ returns the queue's job counts (6 ms)
@mayday-command/api:test:unit: removeAllFailedJobs
@mayday-command/api:test:unit: ✓ removes every failed job and reports how many (17 ms)
@mayday-command/api:test:unit: removeExpiredFailedJobs
@mayday-command/api:test:unit: ✓ removes every failed job older than 7 days, with no limit, and returns how many (23 ms)
@mayday-command/api:test:unit: removeJob
@mayday-command/api:test:unit: ✓ removes a job no worker is running (4 ms)
@mayday-command/api:test:unit: ✓ refuses to remove a job a worker is running (409) (50 ms)
@mayday-command/api:test:unit: ✓ returns 404 for a job that does not exist (5 ms)
@mayday-command/api:test:unit: retryAllFailedJobs
@mayday-command/api:test:unit: ✓ retries every failed job and reports how many (5 ms)
@mayday-command/api:test:unit: ✓ says so when there is nothing to retry (19 ms)
@mayday-command/api:test:unit: retryFailedJob
@mayday-command/api:test:unit: ✓ retries the job (4 ms)
@mayday-command/api:test:unit: ✓ returns 404 for a job that does not exist (21 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/department/department.dto.test.ts
@mayday-command/api:test:unit: DepartmentCreateDTO
@mayday-command/api:test:unit: ✓ keeps the name and code, and strips anything else (9 ms)
@mayday-command/api:test:unit: ✓ refuses a code with capital letters (400) (6 ms)
@mayday-command/api:test:unit: ✓ refuses a code with a space (400) (2 ms)
@mayday-command/api:test:unit: ✓ refuses a code with brackets (400) (1 ms)
@mayday-command/api:test:unit: ✓ refuses a code with a colon (400) (1 ms)
@mayday-command/api:test:unit: ✓ refuses a code with a double hyphen (400) (1 ms)
@mayday-command/api:test:unit: ✓ refuses a code with a leading hyphen (400) (1 ms)
@mayday-command/api:test:unit: ✓ refuses a code with a trailing hyphen (400) (1 ms)
@mayday-command/api:test:unit: ✓ requires a name (400) (2 ms)
@mayday-command/api:test:unit: DepartmentUpdateDTO
@mayday-command/api:test:unit: ✓ keeps the name, code and active state, and strips id and members (2 ms)
@mayday-command/api:test:unit: ✓ checks the code format on update too (400) (25 ms)
@mayday-command/api:test:unit: DepartmentMemberDTO
@mayday-command/api:test:unit: ✓ requires an account ID that is a UUID (400) (3 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/pages/admin/tags/[id].test.tsx
@mayday-command/portal:test:unit: AdminTagPage
@mayday-command/portal:test:unit: ✓ loads the tag, and shows its new label once saved (427 ms)
@mayday-command/portal:test:unit: ✓ waits for the ID, then loads once Next fills it in (113 ms)
@mayday-command/portal:test:unit: ✓ shows an error when the load fails (50 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:uni PASS tests/unit/auth/auth.service.test.ts
@mayday-command/api:test:unit: AuthService
@mayday-command/api:test:unit: createCookieLogin
@mayday-command/api:test:unit: ✓ sets the login cookie, httpOnly, and does not hand the token back in the response (287 ms)
@mayday-command/api:test:unit: ✓ expires the cookie when the token itself expires (5 ms)
@mayday-command/api:test:unit: ✓ uses a "lax", non-secure cookie outside production (41 ms)
@mayday-command/api:test:unit: ✓ uses a "none", secure cookie in production (5 ms)
@mayday-command/api:test:unit: ✓ passes a signing failure through without setting a cookie (12 ms)
@mayday-command/api:test:unit: createCookieLogout
@mayday-command/api:test:unit: ✓ clears the cookie with the options it was set with, and returns success (6 ms)
@mayday-command/api:test:unit: decodeTokenEmailVerify
@mayday-command/api:test:unit: ✓ decodes a valid token (41 ms)
@mayday-command/api:test:unit: ✓ passes ignoreExpiration to the jwt library and skips the manual expiry check when asked (5 ms)
@mayday-command/api:test:unit: ✓ rejects a token of another type (403) (19 ms)
@mayday-command/api:test:unit: ✓ tells the user to request a new link when the token has expired (403) (6 ms)
@mayday-command/api:test:unit: ✓ rejects a token with a bad signature (403) (21 ms)
@mayday-command/api:test:unit: ✓ rejects anything else that goes wrong while verifying, as an invalid token (403) (5 ms)
@mayday-command/api:test:unit: decodeTokenPasswordReset
@mayday-command/api:test:unit: ✓ decodes a valid reset token using the password reset secret (26 ms)
@mayday-command/api:test:unit: ✓ tells the user to request a new link when the token has expired (403) (7 ms)
@mayday-command/api:test:unit: token encryption
@mayday-command/api:test:unit: ✓ rejects a raw, unencrypted JWT before verifying it (403) (24 ms)
@mayday-command/api:test:unit: ✓ rejects a token that was altered after encryption (403) (5 ms)
@mayday-command/api:test:unit: decodeTokenInvitation
@mayday-command/api:test:unit: ✓ decodes a valid invitation token using the invitation secret (8 ms)
@mayday-command/api:test:unit: ✓ rejects a token of another type (403) (5 ms)
@mayday-command/api:test:unit: ✓ tells the user to request a new invitation when the token has expired (403) (27 ms)
@mayday-command/api:test:unit: generateTokenEmailVerify
@mayday-command/api:test:unit: ✓ generates a token on success (4 ms)
@mayday-command/api:test:unit: ✓ passes a signing failure through unchanged (17 ms)
@mayday-command/api:test:unit: generateTokenInvitation
@mayday-command/api:test:unit: ✓ signs the token to expire exactly when the invitation does, and encrypts it (5 ms)
@mayday-command/api:test:unit: generateTokenLogin
@mayday-command/api:test:unit: ✓ generates the access token on success, expiring when the token itself does (22 ms)
@mayday-command/api:test:unit: ✓ passes a signing failure through unchanged (5 ms)
@mayday-command/api:test:unit: generateTokenPasswordReset
@mayday-command/api:test:unit: ✓ signs a password reset token for the account, with no email in it, and encrypts it (16 ms)
@mayday-command/api:test:unit: ✓ passes a signing failure through unchanged (8 ms)
@mayday-command/api:test:unit: generateTokenMFAChallenge
@mayday-command/api:test:unit: ✓ signs a challenge token with its own secret, lifetime and token type (21 ms)
@mayday-command/api:test:unit: decodeTokenMFAChallenge
@mayday-command/api:test:unit: ✓ decodes a valid challenge token using the MFA secret (5 ms)
@mayday-command/api:test:unit: ✓ rejects a token of another type, such as a login or email-verify token (17 ms)
@mayday-command/api:test:unit: ✓ tells the user to log in again when the token has expired (5 ms)
@mayday-command/api:test:unit: ✓ rejects a token with a bad signature (18 ms)
@mayday-command/api:test:unit: ✓ rejects anything else that goes wrong while verifying, as an invalid token (6 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/logger/logger.service.test.ts
@mayday-command/api:test:unit: LoggerService
@mayday-command/api:test:unit: debug
@mayday-command/api:test:unit: ✓ logs the message with the default prefix when no context is given (353 ms)
@mayday-command/api:test:unit: ✓ logs the message with a context-scoped prefix when context is given (6 ms)
@mayday-command/api:test:unit: ✓ does not append a data segment when no data is provided (33 ms)
@mayday-command/api:test:unit: ✓ redacts every sensitive key the API uses, and leaves other fields alone (6 ms)
@mayday-command/api:test:unit: ✓ matches sensitive keys without regard to letter case (10 ms)
@mayday-command/api:test:unit: ✓ no longer treats keys the API does not use as sensitive (5 ms)
@mayday-command/api:test:unit: ✓ redacts every password in a stringified password-change body, as the HTTP interceptor sends it (24 ms)
@mayday-command/api:test:unit: ✓ parses a stringified JSON payload and redacts sensitive keys (4 ms)
@mayday-command/api:test:unit: ✓ redacts sensitive keys nested inside sub-objects (25 ms)
@mayday-command/api:test:unit: ✓ redacts sensitive keys inside arrays (10 ms)
@mayday-command/api:test:unit: ✓ logs a Date as itself instead of taking it apart (5 ms)
@mayday-command/api:test:unit: ✓ returns primitive data payloads untouched (non-object, non-string) (6 ms)
@mayday-command/api:test:unit: ✓ returns falsy data payloads without a data segment (4 ms)
@mayday-command/api:test:unit: ✓ passes through a falsy value directly when sanitizeData is invoked with one (39 ms)
@mayday-command/api:test:unit: ✓ formats a non-string message as-is without attempting URL sanitization (5 ms)
@mayday-command/api:test:unit: ✓ keeps a non-JSON string payload as-is, without writing an extra entry about it (19 ms)
@mayday-command/api:test:unit: ✓ sanitizes a URL embedded in the log message (6 ms)
@mayday-command/api:test:unit: ✓ sanitizes the query string of a bare request path, as the HTTP interceptor logs it (4 ms)
@mayday-command/api:test:unit: ✓ sanitizes every URL in a message, not just the first (5 ms)
@mayday-command/api:test:unit: ✓ leaves a path without a query string as it is (24 ms)
@mayday-command/api:test:unit: ✓ leaves a message without a URL untouched (4 ms)
@mayday-command/api:test:unit: ✓ returns the original message when the matched URL fails to parse (4 ms)
@mayday-command/api:test:unit: error
@mayday-command/api:test:unit: ✓ logs the formatted message via super.error (23 ms)
@mayday-command/api:test:unit: ✓ also logs the stack trace in red when a trace is provided (4 ms)
@mayday-command/api:test:unit: ✓ does not log a second time when no trace is provided (25 ms)
@mayday-command/api:test:unit: ✓ redacts sensitive data when provided alongside the error (4 ms)
@mayday-command/api:test:unit: warn
@mayday-command/api:test:unit: ✓ includes redacted data, like every other level (4 ms)
@mayday-command/api:test:unit: ✓ logs the formatted message via super.warn (5 ms)
@mayday-command/api:test:unit: verbose
@mayday-command/api:test:unit: ✓ logs under its own level, in every environment, so the level filter in main.ts decides (5 ms)
@mayday-command/api:test:unit: log
@mayday-command/api:test:unit: ✓ logs under its own level, in every environment, instead of as debug (27 ms)
@mayday-command/api:test:unit: getColorFunction (via public log levels)
@mayday-command/api:test:unit: ✓ uses a color function for every known level without throwing (5 ms)
@mayday-command/api:test:unit: ✓ falls back to the default (white) color function for an unknown level (13 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/assets/assets.controller.test.ts
@mayday-command/api:test:unit: AssetsController
@mayday-command/api:test:unit: ✓ redirects to the signed link, marked not to be cached (2 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/message-queue/mq.options.test.ts
@mayday-command/api:test:unit: getQueueRootOptions
@mayday-command/api:test:unit: ✓ builds the Redis connection from the DB_QUEUE_* settings (3 ms)
@mayday-command/api:test:unit: ✓ uses the configured prefix so this process gets its own queue namespace (1 ms)
@mayday-command/api:test:unit: ✓ leaves the prefix unset (BullMQ default) when DB_QUEUE_PREFIX is missing
@mayday-command/api:test:unit: ✓ treats an empty DB_QUEUE_PREFIX as unset instead of a real, empty prefix
@mayday-command/api:test:unit: emailQueueName
@mayday-command/api:test:unit: ✓ names the email queue 'email' (23 ms)
@mayday-command/api:test:unit: failedJobRetentionMS
@mayday-command/api:test:unit: ✓ keeps failed jobs for 7 days (1 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/utils/helpers/serializeSchemaLoading.test.ts
@mayday-command/api:test:unit: serializeSchemaLoading
@mayday-command/api:test:unit: ✓ is still needed: TypeORM overlaps queries on its own (86 ms)
@mayday-command/api:test:unit: ✓ runs the queries one at a time and loads the same tables (13 ms)
@mayday-command/api:test:unit: ✓ carries on after a failed query, and gives the error to its caller (1 ms)
@mayday-command/api:test:unit: ✓ changes TypeORM's Postgres query runner by default
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/utils/decorators/AllowUnverifiedEmail.decorator.test.ts
@mayday-command/api:test:unit: AllowUnverifiedEmail
@mayday-command/api:test:unit: ✓ flags the route as open to unverified accounts (1 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/utils/interceptors/DataResponse.interceptor.test.ts
@mayday-command/api:test:unit: DataResponse
@mayday-command/api:test:unit: ✓ wraps the handler result in a data envelope (2 ms)
@mayday-command/api:test:unit: ✓ logs the request method and URL when the stream finalizes
@mayday-command/api:test:unit: ✓ falls back to request.url when originalUrl is missing
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/utils/decorators/StrictThrottle.decorator.test.ts
@mayday-command/api:test:unit: StrictThrottle
@mayday-command/api:test:unit: ✓ allows ten requests a minute (2 ms)
@mayday-command/api:test:unit: ✓ blocks the IP for fifteen minutes once the limit is exceeded (1 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/utils/filters/TooManyRequests.filter.test.ts
@mayday-command/api:test:unit: TooManyRequestsFilter
@mayday-command/api:test:unit: ✓ sends the Retry-After header and the 429 body when the wait is known (2 ms)
@mayday-command/api:test:unit: ✓ sends no Retry-After header when the wait is unknown (2 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/assets/storage.service.test.ts
@mayday-command/api:test:unit: StorageService
@mayday-command/api:test:unit: client
@mayday-command/api:test:unit: ✓ uses path-style addressing, which MinIO needs, against the configured endpoint and region (51 ms)
@mayday-command/api:test:unit: upload
@mayday-command/api:test:unit: ✓ puts the file in the configured bucket with its content type (2 ms)
@mayday-command/api:test:unit: ✓ passes a storage failure through (6 ms)
@mayday-command/api:test:unit: delete
@mayday-command/api:test:unit: ✓ deletes the key from the configured bucket (2 ms)
@mayday-command/api:test:unit: getSignedDownloadURL
@mayday-command/api:test:unit: ✓ signs a download link that lasts five minutes (2 ms)
@mayday-command/api:test:unit: ✓ names the download after the original file, safely encoded (1 ms)
@mayday-command/api:test:unit:
@mayday-command/portal:test:uni PASS tests/unit/utils/guards/JWTAccessTokenGuard.guard.test.tslecule.test.tsx
@mayday-command/api:test:unit: JWTAccessTokenGuard
@mayday-command/api:test:unit: handleRequest
@mayday-command/api:test:unit: ✓ returns the account when authentication succeeds and email is verified (19 ms)
@mayday-command/api:test:unit: ✓ throws the provided error when authentication fails (5 ms)
@mayday-command/api:test:unit: ✓ throws an UnauthorizedException when there is no account and no error (7 ms)
@mayday-command/api:test:unit: ✓ throws ForbiddenException when the email is not verified (1 ms)
@mayday-command/api:test:unit: ✓ lets an unverified account through a route marked @AllowUnverifiedEmail()
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/utils/decorators/StrongPassword.decorator.test.ts
@mayday-command/api:test:unit: StrongPassword
@mayday-command/api:test:unit: ✓ accepts "Sup3rSecure!Pass" (4 ms)
@mayday-command/api:test:unit: ✓ accepts "Abcdefgh1!jk"
@mayday-command/api:test:unit: ✓ accepts "aA1.aA1.aA1."
@mayday-command/api:test:unit: ✓ accepts "Correct-Horse-9-Battery" (4 ms)
@mayday-command/api:test:unit: ✓ accepts exactly 12 and exactly 60 characters
@mayday-command/api:test:unit: ✓ rejects 11 characters, naming the minimum (1 ms)
@mayday-command/api:test:unit: ✓ rejects 61 characters, naming the maximum
@mayday-command/api:test:unit: ✓ rejects a password with no uppercase letter, with the strength message (1 ms)
@mayday-command/api:test:unit: ✓ rejects a password with no lowercase letter, with the strength message (1 ms)
@mayday-command/api:test:unit: ✓ rejects a password with no number, with the strength message
@mayday-command/api:test:unit: ✓ rejects a password with no special character, with the strength message
@mayday-command/api:test:unit: ✓ only counts the listed special characters
@mayday-command/api:test:unit: ✓ rejects the non-string undefined (1 ms)
@mayday-command/api:test:unit: ✓ rejects the non-string null
@mayday-command/api:test:unit: ✓ rejects the non-string 123456789012 (1 ms)
@mayday-command/api:test:unit: ✓ rejects the non-string {}
@mayday-command/api:test:unit: ✓ rejects the non-string ["Sup3rSecure!Pass"] (1 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/utils/filters/TypeORMException.filter.test.ts
@mayday-command/api:test:unit: TypeORMExceptionFilter
@mayday-command/api:test:unit: ✓ maps a known Postgres error code to its HTTP translation (26 ms)
@mayday-command/api:test:unit: ✓ falls back to a 500 and logs the error for unmapped error codes (3 ms)
@mayday-command/api:test:unit: ✓ falls back to a 500 and logs the error when no driver error code is present (39 ms)
@mayday-command/api:test:unit: ✓ falls back to a 500 when the exception carries no driverError at all (18 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/utils/helpers/canViewTicket.test.ts
@mayday-command/api:test:unit: canViewTicket
@mayday-command/api:test:unit: ✓ lets a platform:admin see any ticket, member or not (2 ms)
@mayday-command/api:test:unit: ✓ lets a platform:agent see any ticket, member or not (1 ms)
@mayday-command/api:test:unit: ✓ lets an organization admin see every ticket in their organization
@mayday-command/api:test:unit: ✓ lets an organization member see a ticket they requested (1 ms)
@mayday-command/api:test:unit: ✓ refuses an organization member someone else's ticket
@mayday-command/api:test:unit: ✓ refuses an account that doesn't belong to the ticket's organization, even its own ticket
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/otp/one-time-passcode.service.test.ts
@mayday-command/api:test:unit: OneTimePasscodeService
@mayday-command/api:test:unit: limits
@mayday-command/api:test:unit: ✓ allows codes ten minutes, five tries, and a one-minute resend wait (2 ms)
@mayday-command/api:test:unit: generate
@mayday-command/api:test:unit: ✓ draws from 0 to 999999 using the secure generator (1 ms)
@mayday-command/api:test:unit: ✓ zero-pads short numbers to six digits
@mayday-command/api:test:unit: hash and matches
@mayday-command/api:test:unit: ✓ stores something other than the code, and matches only the right code (259 ms)
@mayday-command/api:test:unit: ✓ treats a stored value argon2 cannot read ("") as no match instead of throwing
@mayday-command/api:test:unit: ✓ treats a stored value argon2 cannot read ("not-an-argon2-hash") as no match instead of throwing
@mayday-command/api:test:unit: ✓ treats a stored value argon2 cannot read ("$P$BOldWordPressHash") as no match instead of throwing
@mayday-command/api:test:unit: timing
@mayday-command/api:test:unit: ✓ expires a code ten minutes after it was issued
@mayday-command/api:test:unit: ✓ recovers the issue time from the expiry
@mayday-command/api:test:unit: ✓ allows a resend one minute after a code was issued
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/mfa/email.mfa-method.test.ts
@mayday-command/api:test:unit: EmailMFAMethod
@mayday-command/api:test:unit: ✓ identifies itself as the email method and requires a verified email (324 ms)
@mayday-command/api:test:unit: ✓ masks the address it will send to (13 ms)
@mayday-command/api:test:unit: issue
@mayday-command/api:test:unit: ✓ emails the plain code and hands back only its hash (8 ms)
@mayday-command/api:test:unit: verify
@mayday-command/api:test:unit: ✓ checks the submitted code against the stored hash (25 ms)
@mayday-command/api:test:unit: ✓ rejects a wrong code (4 ms)
@mayday-command/api:test:unit: ✓ rejects everything when the challenge has no stored hash (27 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/utils/helpers/formatDuration.test.ts
@mayday-command/api:test:unit: formatDuration
@mayday-command/api:test:unit: ✓ reads ten minutes as "600000" (1 ms)
@mayday-command/api:test:unit: ✓ reads one minute as "60000"
@mayday-command/api:test:unit: ✓ reads a whole hour as "3600000" (1 ms)
@mayday-command/api:test:unit: ✓ reads whole hours as "10800000"
@mayday-command/api:test:unit: ✓ reads a whole day as "86400000"
@mayday-command/api:test:unit: ✓ reads whole days as "604800000"
@mayday-command/api:test:unit: ✓ keeps an hour and a half in minutes instead of rounding up to 2 hours
@mayday-command/api:test:unit: ✓ rounds to the nearest minute, so a send a moment later still reads the full lifetime (1 ms)
@mayday-command/api:test:unit: ✓ never reads less than 1 minute, even with no time left
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/email/email.connection.test.ts
@mayday-command/api:test:unit: getEmailConnectionOptions
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/ticket/create.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/templates/content-archive.template.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/utils/onboarding/steps.test.ts
@mayday-command/portal:test:unit: RUNS tests/unit/pages/organization/index.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/organization/logo.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/utils/helpers/focus-main-content.test.ts
@mayday-command/portal:test:unit: RUNS tests/unit/utils/access/isReadOnlyOrganization.test.ts
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/account/role.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/utils/helpers/field-error.test.tsx
@mayday-command/portal:test:uni PASS tests/unit/utils/exceptions/TooManyRequests.exception.test.ts
@mayday-command/api:test:unit: TooManyRequestsException
@mayday-command/api:test:unit: ✓ is a 429 carrying the wait in its body when one is known (2 ms)
@mayday-command/api:test:unit: ✓ leaves retryAfterSeconds out of the body when the wait is unknown (1 ms)
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/utils/decorators/GetAccountData.decorator.test.ts
@mayday-command/api:test:unit: GetAccountData
@mayday-command/api:test:unit: ✓ returns the full request when no data key is provided (1 ms)
@mayday-command/api:test:unit: ✓ returns the requested property when a data key is provided
@mayday-command/api:test:unit:
@mayday-command/api:test:unit: PASS tests/unit/utils/helpers/detectContentType.test.ts
@mayday-command/api:test:unit: detectContentType
@mayday-command/api:test:unit: ✓ recognizes a real png file from its contents (9 ms)
@mayday-command/api:test:unit: ✓ recognizes a real jpeg file from its contents (4 ms)
@mayday-command/api:test:unit: ✓ recognizes a real webp file from its contents (3 ms)
@mayday-command/api:test:unit: ✓ recognizes a PDF
@mayday-command/api:test:unit: ✓ recognizes a DOCX: a ZIP that lists [Content_Types].xml and word/ (1 ms)
@mayday-command/api:test:unit: ✓ recognizes a JSON object (1 ms)
@mayday-command/api:test:unit: ✓ recognizes a JSON array
@mayday-command/api:test:unit: ✓ recognizes JSON with a byte order mark and whitespace (1 ms)
@mayday-command/api:test:unit: ✓ treats plain text as plain text
@mayday-command/api:test:unit: ✓ treats text that looks like JSON but does not parse as plain text (1 ms)
@mayday-command/api:test:unit: PASS tests/unit/components/molecules/forms/ticket/create.molecule.test.tsx (29.465 s)
@mayday-command/portal:test:unit: TicketCreateForm
@mayday-command/portal:test:unit: ✓ preselects the only organization (1971 ms)
@mayday-command/portal:test:unit: ✓ offers only active departments (891 ms)
@mayday-command/portal:test:unit: ✓ shows messages for missing fields, then clears them as they are edited (1070 ms)
@mayday-command/portal:test:unit: ✓ clears a select when its select-all value is chosen (593 ms)
@mayday-command/portal:test:unit: ✓ sends the ticket with its files and goes to the list (1025 ms)
@mayday-command/portal:test:unit: ✓ leaves the department out when none is chosen (701 ms)
@mayday-command/portal:test:unit: ✓ shows the API error and stays on the form (767 ms)
@mayday-command/portal:test:unit: ✓ keeps going when the lists fail to load (201 ms)
@mayday-command/portal:test:unit: ✓ does not show staff fields to a customer (407 ms)
@mayday-command/portal:test:unit: as staff
@mayday-command/portal:test:unit: ✓ asks who the ticket is for, with the organization members and the staff member (1242 ms)
@mayday-command/portal:test:unit: ✓ requires a requester (954 ms)
@mayday-command/portal:test:unit: ✓ offers only Assign to me without a department, and the department members with one (1261 ms)
@mayday-command/portal:test:unit: ✓ clears the assignee and requester when their lists change (1249 ms)
@mayday-command/portal:test:unit: ✓ clears the department members when the department is cleared (340 ms)
@mayday-command/portal:test:unit: ✓ sends the requester, assignee and tags (884 ms)
@mayday-command/portal:test:unit: ✓ treats a select-all tag choice as none (695 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/helpers/field-error.test.tsx
@mayday-command/portal:test:unit: fieldErrorProps
@mayday-command/portal:test:unit: ✓ marks a field invalid and gives its message as an alert (260 ms)
@mayday-command/portal:test:unit: ✓ leaves a field with no message valid, with nothing to show (4 ms)
@mayday-command/portal:test:unit: ✓ treats an emptied message as valid, the way a form clears one field (2 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/spinner.atom.test.tsx
@mayday-command/portal:test:unit: Spinner
@mayday-command/portal:test:unit: ✓ renders nothing when showSpinner is false (137 ms)
@mayday-command/portal:test:unit: ✓ renders the spinner when showSpinner is true (86 ms)
@mayday-command/portal:test:unit: ✓ applies the default bgColor, opacity, and size (170 ms)
@mayday-command/portal:test:unit: ✓ applies a custom bgColor when provided (7 ms)
@mayday-command/portal:test:unit: ✓ applies a custom opacity when provided (13 ms)
@mayday-command/portal:test:unit: ✓ applies a custom size when provided (21 ms)
@mayday-command/portal:test:unit: ✓ uses the white Mayday Command logo (11 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/templates/content-archive.template.test.tsx
@mayday-command/portal:test:unit: ContentArchiveTemplate
@mayday-command/portal:test:unit: ✓ renders the PortalTemplate wrapper with the page title (156 ms)
@mayday-command/portal:test:unit: ✓ adds no main landmark of its own, since PortalTemplate already provides one (8 ms)
@mayday-command/portal:test:unit: ✓ renders the listings heading using the page title (56 ms)
@mayday-command/portal:test:unit: ✓ renders the create button with the correct href and label (241 ms)
@mayday-command/portal:test:unit: ✓ renders children content (10 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/helpers/proxy-admin-setup.test.ts
@mayday-command/portal:test:unit: setupAdminProxy
@mayday-command/portal:test:unit: ✓ asks the API whether setup is required (20 ms)
@mayday-command/portal:test:unit: ✓ asks the API on every request, so a reset database shows setup again (4 ms)
@mayday-command/portal:test:unit: while the install has no admin
@mayday-command/portal:test:unit: ✓ sends / to setup (3 ms)
@mayday-command/portal:test:unit: ✓ sends /login to setup (48 ms)
@mayday-command/portal:test:unit: ✓ sends /register to setup (3 ms)
@mayday-command/portal:test:unit: ✓ sends /organization/123 to setup (4 ms)
@mayday-command/portal:test:unit: ✓ lets /setup through (8 ms)
@mayday-command/portal:test:unit: ✓ lets /setup/register through (1 ms)
@mayday-command/portal:test:unit: ✓ lets /setup/verify through (1 ms)
@mayday-command/portal:test:unit: once an admin exists
@mayday-command/portal:test:unit: ✓ lets / through (3 ms)
@mayday-command/portal:test:unit: ✓ lets /login through (2 ms)
@mayday-command/portal:test:unit: ✓ lets /setupguide through (2 ms)
@mayday-command/portal:test:unit: ✓ lets /setup through (2 ms)
@mayday-command/portal:test:unit: ✓ lets /setup/verify through (2 ms)
@mayday-command/portal:test:unit: ✓ sends the setup register page to login (10 ms)
@mayday-command/portal:test:unit: when the API cannot be reached
@mayday-command/portal:test:unit: PASS tests/unit/utils/onboarding/steps.test.ts
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/pages/_app.test.tsx
@mayday-command/portal:test:unit: onboardingSteps/pages/ticket/create.test.tsx
@mayday-command/api:test:unit: src | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: app.docs.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: app.setup.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: src/account | 99.4 | 99.1 | 95.83 | 99.39 |  
@mayday-command/api:test:unit: account.controller.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: account.service.ts | 99.27 | 99.1 | 93.1 | 99.26 | 154,385  
@mayday-command/api:test:unit: src/assets | 100 | 97.61 | 100 | 100 |  
@mayday-command/api:test:unit: assets.controller.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: assets.service.ts | 100 | 97.5 | 100 | 100 | 126  
@mayday-command/api:test:unit: storage.service.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: src/auth | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: auth.service.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: src/cron | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: cron.service.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: src/department | 99.25 | 97.22 | 100 | 99.21 |  
@mayday-command/api:test:unit: department.controller.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: department.service.ts | 98.98 | 97.22 | 100 | 98.93 | 285  
@mayday-command/api:test:unit: src/email | 100 | 91.66 | 100 | 100 |  
@mayday-command/api:test:unit: email.connection.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: email.processor.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: email.service.ts | 100 | 90 | 100 | 100 | 127  
@mayday-command/api:test:unit: src/invitation | 100 | 95.94 | 100 | 100 |  
@mayday-command/api:test:unit: invitation.controller.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: invitation.service.ts | 100 | 95.94 | 100 | 100 | 169,404,423  
@mayday-command/api:test:unit: src/logger | 100 | 95 | 100 | 100 |  
@mayday-command/api:test:unit: logger.service.ts | 100 | 95 | 100 | 100 | 147-154  
@mayday-command/api:test:unit: src/membership | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: membership-copy.service.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: src/message-queue | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: mq.controller.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: mq.options.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: mq.service.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: src/mfa | 99.24 | 100 | 95.65 | 99.2 |  
@mayday-command/api:test:unit: email.mfa-method.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: mfa-method-handlers.token.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: mfa.controller.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: mfa.service.ts | 98.93 | 100 | 93.75 | 98.9 | 126  
@mayday-command/api:test:unit: src/organization | 100 | 96.87 | 100 | 100 |  
@mayday-command/api:test:unit: organization.controller.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: organization.service.ts | 100 | 96.87 | 100 | 100 | 234  
@mayday-command/api:test:unit: src/otp | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: one-time-passcode.service.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: src/tag | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: tag.controller.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: tag.service.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: src/ticket | 97.09 | 96.22 | 98.76 | 96.98 |  
@mayday-command/api:test:unit: ticket-changes.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: ticket-notification.service.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: ticket.controller.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: ticket.service.ts | 96.11 | 94.5 | 98.11 | 95.96 | 428,432,457,461,483-485,582,586,699,736-737,758-759,838
@mayday-command/api:test:unit: src/utils/constants | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: allow-unverified-email.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: deactivated-organization.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: member-schema.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: mfa-challenge-schema.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: role.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: session-schema.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: slug.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: success-schema.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: ticket-status.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: ticket-timers.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: src/utils/decorators | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: AllowUnverifiedEmail.decorator.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: GetAccountData.decorator.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: RequiresRole.decorator.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: StrictThrottle.decorator.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: StrongPassword.decorator.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: src/utils/exceptions | 100 | 100 | 100 | 100 |  
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/pages/_app.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/ticket/create.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/templates/public.template.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/utils/access/hasRole.test.ts
@mayday-command/portal:test:unit: RUNS tests/unit/utils/onboarding/steps.test.ts
@mayday-command/portal:test:unit: RUNS tests/unit/pages/organization/index.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/molecules/forms/organization/logo.molecule.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/utils/helpers/focus-main-content.test.ts
@mayday-command/portal:test:unit: RUNS tests/unit/utils/access/isReadOnlyOrganization.test.ts
@mayday-command/api:test:unit: TooManyRequests.exception.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: src/utils/filters | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: JWTException.filter.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: TooManyRequests.filter.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: TypeORMException.filter.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: src/utils/guards | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: JWTAccessTokenGuard.guard.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: RolesGuard.guard.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: src/utils/helpers | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: canViewTicket.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: detectContentType.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: formatDuration.ts | 100 | 100 | 100 | 100 |  
@mayday-command/api:test:unit: s ✓ orders the steps email, then organization (34 ms) 100 | 100 |  
@mayday-command/portal:test:unit: ✓ lets only the organization step be dismissed (2 ms)
@mayday-command/portal:test:unit: getOnboardingState
@mayday-command/portal:test:unit: ✓ reports organization membership and staff status from the account (3 ms)
@mayday-command/portal:test:unit: ✓ passes the page context through (1 ms)
@mayday-command/portal:test:unit: getActiveStep
@mayday-command/portal:test:unit: ✓ is the email step when the email is not verified (2 ms)
@mayday-command/portal:test:unit: ✓ is the organization step for an orgless, non-staff account on the dashboard (1 ms)
@mayday-command/portal:test:unit: ✓ does not prompt for an organization off the dashboard (1 ms)
@mayday-command/portal:test:unit: ✓ does not prompt a staff account for an organization (1 ms)
@mayday-command/portal:test:unit: ✓ does not prompt an account that already has an organization (2 ms)
@mayday-command/portal:test:unit: ✓ opens the organization step on request even for an account that already has one, on any page (1 ms)
@mayday-command/portal:test:unit: ✓ still puts an unverified email ahead of a requested organization (2 ms)
@mayday-command/portal:test:unit: getApplicableSteps
@mayday-command/portal:test:unit: ✓ lists both steps for an orgless account on the dashboard (1 ms)
@mayday-command/portal:test:unit: ✓ omits the organization step when it is not needed (1 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/account/role.molecule.test.tsx
@mayday-command/portal:test:unit: AccountRoleForm
@mayday-command/portal:test:unit: ✓ only enables Save for a different role (450 ms)
@mayday-command/portal:test:unit: ✓ saves a change between platform roles without asking (114 ms)
@mayday-command/portal:test:unit: ✓ gives an account with no role one (42 ms)
@mayday-command/portal:test:unit: ✓ asks before taking someone out of the platform staff (95 ms)
@mayday-command/portal:test:unit: ✓ puts the role back when the change is cancelled (47 ms)
@mayday-command/portal:test:unit: ✓ reloads the page when you change your own role (19 ms)
@mayday-command/portal:test:unit: ✓ shows the API's refusal and keeps the old role (35 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/organization/logo.molecule.test.tsx
@mayday-command/portal:test:unit: OrganizationLogoForm
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders the file input placeholder and disabled submit button (384 ms)
@mayday-command/portal:test:unit: ✓ does not render an alert by default (21 ms)
@mayday-command/portal:test:unit: openFileUploadDialogue
@mayday-command/portal:test:unit: ✓ clicks the hidden file input when the visible input is clicked (23 ms)
@mayday-command/portal:test:unit: file icon
@mayday-command/portal:test:unit: ✓ opens the file picker when the icon is clicked, same as the input (16 ms)
@mayday-command/portal:test:unit: ✓ exposes the icon as a labelled button (35 ms)
@mayday-command/portal:test:unit: handleFileSelect
@mayday-command/portal:test:unit: ✓ updates the visible field with the selected file name and enables submit (31 ms)
@mayday-command/portal:test:unit: submitForm
@mayday-command/portal:test:unit: ✓ shows an error and does not call axios when no file is selected (24 ms)
@mayday-command/portal:test:unit: ✓ calls axios with a multipart FormData payload when a file is selected (31 ms)
@mayday-command/portal:test:unit: ✓ schedules a page reload after a successful upload (21 ms)
@mayday-command/portal:test:unit: ✓ shows the error alert and calls onFormResponseReceived on failure (20 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/organization/index.test.tsx
@mayday-command/portal:test:unit: OrganizationArchivePage
@mayday-command/portal:test:unit: ✓ renders the portal template with the Organizations title (60 ms)
@mayday-command/portal:test:unit: ✓ renders a card for each accessible organization (82 ms)
@mayday-command/portal:test:unit: ✓ shows each organization logo on its card, falling back to the default logo (14 ms)
@mayday-command/portal:test:unit: ✓ renders nothing extra when the account has no organization access (5 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/organization/delete.molecule.test.tsx
@mayday-command/portal:test:unit: OrganizationDeleteForm
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders the initial delete button (234 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: RUNS tests/unit/pages/_app.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/pages/ticket/create.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/components/templates/public.template.test.tsx
@mayday-command/portal:test:unit: RUNS tests/unit/utils/access/hasRole.test.ts
@mayday-command/portal:test:unit: RUNS tests/unit/pages/organization/index.test.tsx
@mayday-command/portal:test:unit: ✓ does not render an alert by default (67 ms)zation/logo.molecule.test.tsx
@mayday-command/portal:test:unit: confirmation flow
@mayday-command/portal:test:unit: ✓ shows the confirmation panel when the delete button is clicked (113 ms)
@mayday-command/portal:test:unit: ✓ returns to the initial state when cancel is clicked (84 ms)
@mayday-command/portal:test:unit: submitDelete
@mayday-command/portal:test:unit: ✓ calls onFormSubmit and axios with expected method/url on confirm (64 ms)
@mayday-command/portal:test:unit: ✓ shows the Processing label and disables buttons while submitting (55 ms)
@mayday-command/portal:test:unit: ✓ schedules a page redirect after a successful delete (36 ms)
@mayday-command/portal:test:unit: ✓ shows the error alert and calls onFormResponseReceived on failure (47 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/access/getAccessibleOrganizations.test.ts
@mayday-command/portal:test:unit: getAccessibleOrganizations
@mayday-command/portal:test:unit: ✓ returns every organization the account belongs to (16 ms)
@mayday-command/portal:test:unit: ✓ returns an empty list with no account, or no memberships (4 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/login.test.tsx
@mayday-command/portal:test:unit: HomePage
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders the public template (157 ms)
@mayday-command/portal:test:unit: ✓ renders the Login heading (28 ms)
@mayday-command/portal:test:unit: ✓ renders the login form (13 ms)
@mayday-command/portal:test:unit: ✓ does not render the spinner by default (11 ms)
@mayday-command/portal:test:unit: handleFormSubmit
@mayday-command/portal:test:unit: ✓ shows the spinner when the form is submitted (40 ms)
@mayday-command/portal:test:unit: handleFormResponseReceived
@mayday-command/portal:test:unit: ✓ hides the spinner when a form response is received (20 ms)
@mayday-command/portal:test:unit: handleLoginSuccess
@mayday-command/portal:test:unit: ✓ keeps the spinner up through login success until the redirect (19 ms)
@mayday-command/portal:test:unit: ✓ sends the user to the portal home page (102 ms)
@mayday-command/portal:test:unit: ✓ completes a pending invitation acceptance when an invitationToken is present (20 ms)
@mayday-command/portal:test:unit: ✓ does not call invitation accept when no invitationToken is present (10 ms)
@mayday-command/portal:test:unit: ✓ still redirects when the invitation accept call fails (33 ms)
@mayday-command/portal:test:unit: second-factor step
@mayday-command/portal:test:unit: ✓ swaps the login form for the code form when a challenge comes back (17 ms)
@mayday-command/portal:test:unit: ✓ goes back to the password form and drops the spinner (34 ms)
@mayday-command/portal:test:unit: ✓ shows and hides the spinner for the code form like it does for the login form (18 ms)
@mayday-command/portal:test:unit: ✓ redirects to the portal once the code is accepted, exactly as after a plain login (13 ms)
@mayday-command/portal:test:unit: ✓ keeps the invitation token through the code step (15 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/ticket/create.test.tsx
@mayday-command/portal:test:unit: TicketCreatePage
@mayday-command/portal:test:unit: ✓ shows the create form under a heading (131 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/access/isReadOnlyOrganization.test.ts
@mayday-command/portal:test:unit: isReadOnlyOrganization
@mayday-command/portal:test:unit: ✓ is true for a customer of a deactivated organization (3 ms)
@mayday-command/portal:test:unit: ✓ is false for platform:admin (1 ms)
@mayday-command/portal:test:unit: ✓ is false for platform:agent (1 ms)
@mayday-command/portal:test:unit: ✓ is false for an organization that is active, or not known (1 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/helpers/focus-main-content.test.ts
@mayday-command/portal:test:unit: focusMainContent
@mayday-command/portal:test:unit: ✓ focuses the main content at once when it is there and focus is nowhere (7 ms)
@mayday-command/portal:test:unit: ✓ waits for a page that draws its main content late (3 ms)
@mayday-command/portal:test:unit: ✓ gives up quietly when the main content never appears (2 ms)
@mayday-command/portal:test:unit: ✓ leaves focus alone when a visitor has moved it to a field in the meantime (7 ms)
@mayday-command/portal:test:unit: ✓ moves focus when the element that had it has left the page (3 ms)
@mayday-command/portal:test:unit: ✓ waits for a dialog to leave the page, and a few frames more, when asked to (3 ms)
@mayday-command/portal:test:unit: ✓ leaves focus on the button a dialog hands it back to as it leaves (3 ms)
@mayday-command/portal:test:unit: ✓ does not wait for a dialog unless asked to (2 ms)
@mayday-command/portal:test:unit: ✓ stops when cancelled (1 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/templates/public.template.test.tsx
@mayday-command/portal:test:unit: PublicTemplate
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders the logo with the correct alt text (33 ms)
@mayday-command/portal:test:unit: ✓ renders the white horizontal logo (6 ms)
@mayday-command/portal:test:unit: ✓ renders the login, register, and forgot password links (70 ms)
@mayday-command/portal:test:unit: ✓ preserves the current query string on the login and register links (19 ms)
@mayday-command/portal:test:unit: ✓ renders the return to website button (12 ms)
@mayday-command/portal:test:unit: ✓ renders children correctly (6 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/_app.test.tsx
@mayday-command/portal:test:unit: App
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders the HeroUIProvider (35 ms)
@mayday-command/portal:test:unit: ✓ renders the page component (16 ms)
@mayday-command/portal:test:unit: ✓ renders the spinner during initial load (4 ms)
@mayday-command/portal:test:unit: ✓ hides the spinner after initial load (5 ms)
@mayday-command/portal:test:unit: componentDidMount
@mayday-command/portal:test:unit: ✓ removes the ssr-splash element (5 ms)
@mayday-command/portal:test:unit: ✓ registers route change event listeners (5 ms)
@mayday-command/portal:test:unit: ✓ logs dev diagnostics when NODE_ENV is development (5 ms)
@mayday-command/portal:test:unit: componentWillUnmount
@mayday-command/portal:test:unit: ✓ deregisters route change event listeners (5 ms)
@mayday-command/portal:test:unit: handleStart
@mayday-command/portal:test:unit: ✓ shows the spinner when a route change starts (6 ms)
@mayday-command/portal:test:unit: handleDone
@mayday-command/portal:test:unit: ✓ hides the spinner when a route change completes (7 ms)
@mayday-command/portal:test:unit: handleNavigate
@mayday-command/portal:test:unit: ✓ follows a link through the router instead of a full page load (54 ms)
@mayday-command/portal:test:unit: handleComplete
@mayday-command/portal:test:unit: ✓ moves focus to the main content when a page has been loaded (7 ms)
@mayday-command/portal:test:unit: ✓ leaves focus alone when only the query changes on the same page (4 ms)
@mayday-command/portal:test:unit: ✓ leaves focus alone for a shallow change, such as switching a tab (4 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/organization/[id].test.tsx
@mayday-command/portal:test:unit: OrganizationSinglePage
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ fetches the organization named by the route param (38 ms)
@mayday-command/portal:test:unit: ✓ does not fetch when the route has no id (3 ms)
@mayday-command/portal:test:unit: ✓ fetches once the id arrives after mount (hard load: query is empty until hydration) (8 ms)
@mayday-command/portal:test:unit: ✓ does not refetch on a re-render with the same id (9 ms)
@mayday-command/portal:test:unit: ✓ shows an error alert when the fetch fails (9 ms)
@mayday-command/portal:test:unit: ✓ shows a default error message when the failure carries no response (4 ms)
@mayday-command/portal:test:unit: ✓ renders an editable Details form for an org:admin on this organization (10 ms)
@mayday-command/portal:test:unit: ✓ shows the logo upload form and the current logo preview for an org:admin (9 ms)
@mayday-command/portal:test:unit: ✓ falls back to the default logo in the preview when the organization has none (7 ms)
@mayday-command/portal:test:unit: ✓ shows only the preview, with no upload form, for a non-admin (7 ms)
@mayday-command/portal:test:unit: ✓ renders a read-only Details form and gated Members/Delete tabs for a non-admin (10 ms)
@mayday-command/portal:test:unit: a deactivated organization
@mayday-command/portal:test:unit: ✓ is shown to its admin as read only (10 ms)
@mayday-command/portal:test:unit: ✓ can still be edited by platform staff who are its admin (9 ms)
@mayday-command/portal:test:unit: handleFormSubmit
@mayday-command/portal:test:unit: ✓ shows the spinner when the details form is submitted (12 ms)
@mayday-command/portal:test:unit: handleFormResponseReceived
@mayday-command/portal:test:unit: ✓ hides the spinner when a form response is received (14 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/skip-link.atom.test.tsx
@mayday-command/portal:test:unit: SkipLink
@mayday-command/portal:test:unit: ✓ links to the main content (70 ms)
@mayday-command/portal:test:unit: ✓ is hidden until it has focus (8 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/access/hasRole.test.ts
@mayday-command/portal:test:unit: hasRole
@mayday-command/portal:test:unit: ✓ matches the account's role (2 ms)
@mayday-command/portal:test:unit: ✓ is false with no account, or an account with no role yet (1 ms)
@mayday-command/portal:test:unit: hasAnyRole
@mayday-command/portal:test:unit: ✓ is true when the account holds one of the roles (1 ms)
@mayday-command/portal:test:unit: ✓ is false when it holds none of them, or no role at all
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/admin/departments/[id].test.tsx
@mayday-command/portal:test:unit: AdminDepartmentPage
@mayday-command/portal:test:unit: ✓ loads the department, and shows its new name once saved (105 ms)
@mayday-command/portal:test:unit: ✓ waits for the ID, then loads once Next fills it in (13 ms)
@mayday-command/portal:test:unit: ✓ shows an error when the load fails (5 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/_error.test.tsx
@mayday-command/portal:test:unit: CustomErrorComponent
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders the error page with the given statusCode (26 ms)
@mayday-command/portal:test:unit: getInitialProps
@mayday-command/portal:test:unit: ✓ returns the result of Error.getInitialProps (2 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/icons/mobile-screen.atom.test.tsx
@mayday-command/portal:test:unit: MobileScreenIcon
@mayday-command/portal:test:unit: ✓ renders an svg with the correct attributes (24 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/access/hasRoleForOrganization.test.ts
@mayday-command/portal:test:unit: hasRoleForOrganization
@mayday-command/portal:test:unit: ✓ returns false when there is no account (2 ms)
@mayday-command/portal:test:unit: ✓ returns false when no organization is given
@mayday-command/portal:test:unit: ✓ returns true for the role held in that organization (1 ms)
@mayday-command/portal:test:unit: ✓ does not carry a role from one organization into another
@mayday-command/portal:test:unit: ✓ returns false for an organization the account does not belong to (1 ms)
@mayday-command/portal:test:unit: ✓ returns false when the account belongs to no organizations
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/verify/email.test.tsx
@mayday-command/portal:test:unit: getServerSideProps
@mayday-command/portal:test:unit: ✓ returns the token from the query string (3 ms)
@mayday-command/portal:test:unit: ✓ returns an empty token when the query string has none (1 ms)
@mayday-command/portal:test:unit: ✓ returns an empty token when the token is repeated (1 ms)
@mayday-command/portal:test:unit: EmailVerifyPage
@mayday-command/portal:test:unit: ✓ renders the heading and the form with the token (34 ms)
@mayday-command/portal:test:unit: ✓ reads the invitation token from the URL (7 ms)
@mayday-command/portal:test:unit: ✓ leaves the invitation token empty when the URL has none (4 ms)
@mayday-command/portal:test:unit: ✓ shows the spinner while the form submits and hides it on response (14 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/templates/admin.template.test.tsx
@mayday-command/portal:test:unit: AdminTemplate
@mayday-command/portal:test:unit: ✓ frames the page for a platform admin with the admin label and sidebar (107 ms)
@mayday-command/portal:test:unit: ✓ leaves out the organization switcher (11 ms)
@mayday-command/portal:test:unit: ✓ sends the role undefined to the dashboard without showing the page (14 ms)
@mayday-command/portal:test:unit: ✓ sends the role organization:admin to the dashboard without showing the page (3 ms)
@mayday-command/portal:test:unit: ✓ sends the role organization:member to the dashboard without showing the page (3 ms)
@mayday-command/portal:test:unit: ✓ sends the role platform:agent to the dashboard without showing the page (3 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/icons/shield-heart.atom.test.tsx
@mayday-command/portal:test:unit: ShieldHeartIcon
@mayday-command/portal:test:unit: ✓ renders an svg with the correct attributes (45 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/admin/index.test.tsx
@mayday-command/portal:test:unit: AdminIndexPage
@mayday-command/portal:test:unit: ✓ redirects to the accounts section, temporarily (5 ms)
@mayday-command/portal:test:unit: ✓ renders nothing (36 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/icons/house.atom.test.tsx
@mayday-command/portal:test:unit: HouseIcon
@mayday-command/portal:test:unit: ✓ renders an svg with the correct attributes (45 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/url-tabs.molecule.test.tsx
@mayday-command/portal:test:unit: URLTabs
@mayday-command/portal:test:unit: ✓ follows a clicked tab link with a client side navigation, not a reload or a jump to the top (14 ms)
@mayday-command/portal:test:unit: ✓ passes the other props through to the tabs (5 ms)
@mayday-command/portal:test:unit: ✓ is hidden until the router is ready, so a reload does not flash the first tab (12 ms)
@mayday-command/portal:test:unit: the selected tab
@mayday-command/portal:test:unit: ✓ is the tab named in the URL (49 ms)
@mayday-command/portal:test:unit: ✓ is the first tab when the URL names no tab (14 ms)
@mayday-command/portal:test:unit: ✓ is the first tab when the URL names a tab that does not exist (6 ms)
@mayday-command/portal:test:unit: ✓ is the first tab when the tab parameter is repeated in the URL (6 ms)
@mayday-command/portal:test:unit: the tab links
@mayday-command/portal:test:unit: ✓ gives every tab a link to the current page with that tab named (83 ms)
@mayday-command/portal:test:unit: ✓ keeps the other query parameters and replaces the tab already in the URL (19 ms)
@mayday-command/portal:test:unit: ✓ leaves the hash out of the links (22 ms)
@mayday-command/portal:test:unit: ✓ uses the query parameter name it is given (17 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/organisms/admin.menu.test.tsx
@mayday-command/portal:test:unit: AdminMenu
@mayday-command/portal:test:unit: ✓ links back to the main portal, ahead of the admin sections (150 ms)
@mayday-command/portal:test:unit: ✓ lists Accounts and Departments under People (43 ms)
@mayday-command/portal:test:unit: ✓ lists Tags under Tickets (22 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/helpers/set-app-inert.test.ts
@mayday-command/portal:test:unit: setAppInert
@mayday-command/portal:test:unit: ✓ marks the app root inert (8 ms)
@mayday-command/portal:test:unit: ✓ clears the attribute again (3 ms)
@mayday-command/portal:test:unit: ✓ leaves everything outside the app root alone (2 ms)
@mayday-command/portal:test:unit: ✓ does nothing when there is no app root (2 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/account/notifications.test.tsx
@mayday-command/portal:test:unit: AccountNotificationsPage
@mayday-command/portal:test:unit: ✓ shows the coming soon notice in the account wrapper, on its own tab (49 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/invitation/accept.test.tsx
@mayday-command/portal:test:unit: InvitationAcceptPage
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ shows the spinner while the preview is loading (55 ms)
@mayday-command/portal:test:unit: ✓ shows an error when the URL has no token (15 ms)
@mayday-command/portal:test:unit: ✓ shows the invitation details after a successful preview (118 ms)
@mayday-command/portal:test:unit: ✓ falls back to "Mayday Command" when the invitation is for no organization (12 ms)
@mayday-command/portal:test:unit: ✓ shows the API error message when the preview fails (9 ms)
@mayday-command/portal:test:unit: ✓ shows a default error message when the preview fails with no response (6 ms)
@mayday-command/portal:test:unit: handleAccept
@mayday-command/portal:test:unit: ✓ redirects to Register with the invitation token and invited email (20 ms)
@mayday-command/portal:test:unit: handleDecline
@mayday-command/portal:test:unit: ✓ declines the invitation and redirects to login (16 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/admin/tags/create.test.tsx
@mayday-command/portal:test:unit: AdminTagCreatePage
@mayday-command/portal:test:unit: ✓ shows the create tag form under its heading (144 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/index.test.tsx
@mayday-command/portal:test:unit: PortalPage
@mayday-command/portal:test:unit: ✓ renders the portal template with the Dashboard title (50 ms)
@mayday-command/portal:test:unit: ✓ adds no main landmark of its own, since PortalTemplate already provides one (7 ms)
@mayday-command/portal:test:unit: ✓ renders the account email from context (11 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/helpers/focus-invalid-field.test.ts
@mayday-command/portal:test:unit: focusFirstInvalidField
@mayday-command/portal:test:unit: ✓ focuses the first field marked invalid, not a later one (19 ms)
@mayday-command/portal:test:unit: ✓ ignores a field marked as not invalid (3 ms)
@mayday-command/portal:test:unit: ✓ focuses the visible button of a select whose hidden native copy is marked invalid (16 ms)
@mayday-command/portal:test:unit: ✓ does nothing when no field is invalid (2 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/icons/microphone-lines.atom.test.tsx
@mayday-command/portal:test:unit: MicrophoneLinesIcon
@mayday-command/portal:test:unit: ✓ renders an svg with the correct attributes (53 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/icons/building.atom.test.tsx
@mayday-command/portal:test:unit: BuildingIcon
@mayday-command/portal:test:unit: ✓ renders an svg with the correct attributes (52 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/admin/departments/create.test.tsx
@mayday-command/portal:test:unit: AdminDepartmentCreatePage
@mayday-command/portal:test:unit: ✓ shows the create department form under its heading (149 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/organization/getOrganizationLogoURL.test.ts
@mayday-command/portal:test:unit: getOrganizationLogoURL
@mayday-command/portal:test:unit: ✓ loads an uploaded logo through the API's asset route (3 ms)
@mayday-command/portal:test:unit: ✓ falls back to the default logo when the organization has none (1 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/account/security.test.tsx
@mayday-command/portal:test:unit: AccountSecurityPage
@mayday-command/portal:test:unit: ✓ renders its form in the account wrapper, on its own tab (22 ms)
@mayday-command/portal:test:unit: ✓ shows the spinner while the form submits and hides it on response (10 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/instrumentation-client.test.ts
@mayday-command/portal:test:unit: instrumentation-client
@mayday-command/portal:test:unit: ✓ stops Zod from testing for eval (2 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/password/reset.test.tsx
@mayday-command/portal:test:unit: getServerSideProps
@mayday-command/portal:test:unit: ✓ returns the token from the query string (3 ms)
@mayday-command/portal:test:unit: ✓ returns an empty token when the query string has none (1 ms)
@mayday-command/portal:test:unit: ✓ returns an empty token when the token is repeated
@mayday-command/portal:test:unit: PasswordResetPage
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders the public template (32 ms)
@mayday-command/portal:test:unit: ✓ renders the Password Reset heading (8 ms)
@mayday-command/portal:test:unit: ✓ renders the password reset form with the token (6 ms)
@mayday-command/portal:test:unit: ✓ does not render the spinner by default (4 ms)
@mayday-command/portal:test:unit: handleFormSubmit
@mayday-command/portal:test:unit: ✓ shows the spinner when the form is submitted (10 ms)
@mayday-command/portal:test:unit: handleFormResponseReceived
@mayday-command/portal:test:unit: ✓ hides the spinner when a form response is received (7 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/password/forgot.test.tsx
@mayday-command/portal:test:unit: PasswordForgotPage
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders the public template (34 ms)
@mayday-command/portal:test:unit: ✓ renders the Forgot Password heading (12 ms)
@mayday-command/portal:test:unit: ✓ renders the password forgot form (9 ms)
@mayday-command/portal:test:unit: ✓ does not render the spinner by default (6 ms)
@mayday-command/portal:test:unit: handleFormSubmit
@mayday-command/portal:test:unit: ✓ shows the spinner when the form is submitted (11 ms)
@mayday-command/portal:test:unit: handleFormResponseReceived
@mayday-command/portal:test:unit: ✓ hides the spinner when a form response is received (21 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/organisms/onboarding/organization.step.test.tsx
@mayday-command/portal:test:unit: OrganizationStep
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ opens on the choice screen by default (35 ms)
@mayday-command/portal:test:unit: ✓ opens straight to the create view when initialView is "create" (5 ms)
@mayday-command/portal:test:unit: handleCreateClick
@mayday-command/portal:test:unit: ✓ switches to the create view (14 ms)
@mayday-command/portal:test:unit: handleCreated
@mayday-command/portal:test:unit: ✓ reloads the page instead of reporting the step complete (11 ms)
@mayday-command/portal:test:unit: handleJoinClick
@mayday-command/portal:test:unit: ✓ closes the modal and navigates to the invites tab (5 ms)
@mayday-command/portal:test:unit: busy state
@mayday-command/portal:test:unit: ✓ reports busy as soon as the create form submits (5 ms)
@mayday-command/portal:test:unit: ✓ reports idle once a form response is received (3 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/ticket/department.test.tsx
@mayday-command/portal:test:unit: TicketDepartmentPage
@mayday-command/portal:test:unit: ✓ shows the department view of the ticket list in the portal, titled Department Tickets (28 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/helpers/ticket-events.test.ts
@mayday-command/portal:test:unit: personName
@mayday-command/portal:test:unit: ✓ joins the names, or gives the fallback (2 ms)
@mayday-command/portal:test:unit: describeEvent
@mayday-command/portal:test:unit: ✓ describes {"type":"created"} (1 ms)
@mayday-command/portal:test:unit: ✓ describes {"fromLabel":"Ann Agent","toLabel":null,"type":"account-changed"} (1 ms)
@mayday-command/portal:test:unit: ✓ describes {"fromLabel":null,"toLabel":"IT","type":"department-changed"} (1 ms)
@mayday-command/portal:test:unit: ✓ describes {"fromLabel":"IT","type":"department-archived"} (1 ms)
@mayday-command/portal:test:unit: ✓ describes {"fromLabel":null,"type":"department-archived"}
@mayday-command/portal:test:unit: ✓ describes {"fromValue":"normal","toValue":"urgent","type":"priority-changed"} (1 ms)
@mayday-command/portal:test:unit: ✓ describes {"fromValue":"open","toValue":"mystery","type":"status-changed"} (1 ms)
@mayday-command/portal:test:unit: ✓ describes {"fromValue":"general","toValue":"bug","type":"type-changed"}
@mayday-command/portal:test:unit: ✓ describes {"toValue":"needs-parts","type":"tag-added"} (1 ms)
@mayday-command/portal:test:unit: ✓ describes {"fromValue":"needs-parts","type":"tag-removed"} (1 ms)
@mayday-command/portal:test:unit: ✓ credits the system when there is no actor, and handles an unknown type (1 ms)
@mayday-command/portal:test:unit: ✓ describes an account change with no labels (1 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/account/invites.test.tsx
@mayday-command/portal:test:unit: AccountInvitesPage
@mayday-command/portal:test:unit: ✓ renders its form in the account wrapper, on its own tab (26 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/icons/address-card.atom.test.tsx
@mayday-command/portal:test:unit: AddressCardIcon
@mayday-command/portal:test:unit: ✓ renders an svg with the correct attributes (28 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/helpers/slugify.test.ts
@mayday-command/portal:test:unit: slugify
@mayday-command/portal:test:unit: ✓ turns "Needs parts" into "needs-parts" (5 ms)
@mayday-command/portal:test:unit: ✓ turns " Café -- Déjà vu! " into "cafe-deja-vu" (2 ms)
@mayday-command/portal:test:unit: ✓ turns "Tier 2 / VIP" into "tier-2-vip" (1 ms)
@mayday-command/portal:test:unit: ✓ turns "!!!" into "" (1 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/helpers/api-error-message.test.ts
@mayday-command/portal:test:unit: formatWait
@mayday-command/portal:test:unit: ✓ puts 1 seconds as "1 second", rounding up so it is never short (3 ms)
@mayday-command/portal:test:unit: ✓ puts 45 seconds as "45 seconds", rounding up so it is never short (1 ms)
@mayday-command/portal:test:unit: ✓ puts 60 seconds as "1 minute", rounding up so it is never short (2 ms)
@mayday-command/portal:test:unit: ✓ puts 61 seconds as "2 minutes", rounding up so it is never short
@mayday-command/portal:test:unit: ✓ puts 900 seconds as "15 minutes", rounding up so it is never short (1 ms)
@mayday-command/portal:test:unit: getRetryAfterSeconds
@mayday-command/portal:test:unit: ✓ reads the figure the API puts in the body (1 ms)
@mayday-command/portal:test:unit: ✓ reads the Retry-After header when the body has none (1 ms)
@mayday-command/portal:test:unit: ✓ prefers the body over the header
@mayday-command/portal:test:unit: ✓ is undefined when nothing names a wait, or the header is not a number (3 ms)
@mayday-command/portal:test:unit: getAPIErrorMessage
@mayday-command/portal:test:unit: ✓ keeps the API message for an ordinary error (2 ms)
@mayday-command/portal:test:unit: ✓ joins validation messages sent as a list
@mayday-command/portal:test:unit: ✓ keeps the API wording for its own 429s, which already say what to do (1 ms)
@mayday-command/portal:test:unit: ✓ replaces the throttler's raw wording, with the wait from the Retry-After header (1 ms)
@mayday-command/portal:test:unit: ✓ still reads kindly when a throttled response names no wait
@mayday-command/portal:test:unit: ✓ falls back to the error message, then to a generic one
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/ticket/index.test.tsx
@mayday-command/portal:test:unit: TicketArchivePage
@mayday-command/portal:test:unit: ✓ shows the ticket list in the portal (40 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/helpers/ticket-format.test.ts
@mayday-command/portal:test:unit: formatTime
@mayday-command/portal:test:unit: ✓ gives a date and time, or nothing (6 ms)
@mayday-command/portal:test:unit: formatSize
@mayday-command/portal:test:unit: ✓ shows undefined bytes as 1 KB (1 ms)
@mayday-command/portal:test:unit: ✓ shows 10 bytes as 1 KB (1 ms)
@mayday-command/portal:test:unit: ✓ shows 2048 bytes as 2 KB (1 ms)
@mayday-command/portal:test:unit: ✓ shows 3145728 bytes as 3.0 MB (1 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/account/settings.test.tsx
@mayday-command/portal:test:unit: AccountSettingsPage
@mayday-command/portal:test:unit: ✓ renders its form in the account wrapper, on its own tab (39 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/icons/menu.atom.test.tsx
@mayday-command/portal:test:unit: MenuIcon
@mayday-command/portal:test:unit: ✓ renders an svg with the correct attributes (47 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/setup/register.test.tsx
@mayday-command/portal:test:unit: SetupRegisterPage
@mayday-command/portal:test:unit: ✓ renders the heading, tagline and setup form in the public template (55 ms)
@mayday-command/portal:test:unit: ✓ shows the spinner while the form submits and hides it on response (23 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/ticket/mine.test.tsx
@mayday-command/portal:test:unit: TicketMinePage
@mayday-command/portal:test:unit: ✓ shows the mine view of the ticket list in the portal, titled My Tickets (65 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/icons/user.atom.test.tsx
@mayday-command/portal:test:unit: UserIcon
@mayday-command/portal:test:unit: ✓ renders an svg with the correct attributes (47 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/icons/eye-filled.atom.test.tsx
@mayday-command/portal:test:unit: EyeFilledIcon
@mayday-command/portal:test:unit: ✓ renders the svg with the correct attributes (46 ms)
@mayday-command/portal:test:unit: ✓ applies the classList prop to the svg (6 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/setup/verify.test.tsx
@mayday-command/portal:test:unit: getServerSideProps
@mayday-command/portal:test:unit: ✓ returns the token from the query string (4 ms)
@mayday-command/portal:test:unit: ✓ returns an empty token when the query string has none (1 ms)
@mayday-command/portal:test:unit: ✓ returns an empty token when the token is repeated (1 ms)
@mayday-command/portal:test:unit: SetupVerifyPage
@mayday-command/portal:test:unit: ✓ renders the heading and the verify form with the token (57 ms)
@mayday-command/portal:test:unit: ✓ sends the signed-in admin to the dashboard, with no invitation (9 ms)
@mayday-command/portal:test:unit: ✓ shows the spinner while the form submits and hides it on response (23 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/icons/tag.atom.test.tsx
@mayday-command/portal:test:unit: TagIcon
@mayday-command/portal:test:unit: ✓ renders an svg with the correct attributes (47 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/account/index.test.tsx
@mayday-command/portal:test:unit: AccountPage
@mayday-command/portal:test:unit: ✓ renders its form in the account wrapper, on its own tab (49 ms)
@mayday-command/portal:test:unit: ✓ shows the spinner while the form submits and hides it on response (21 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/_document.test.tsx
@mayday-command/portal:test:unit: Document page
@mayday-command/portal:test:unit: ✓ renders the html shell with english language (24 ms)
@mayday-command/portal:test:unit: ✓ renders the breadcrumb, image, and organization JSON-LD blocks (4 ms)
@mayday-command/portal:test:unit: ✓ renders the favicon link (3 ms)
@mayday-command/portal:test:unit: ✓ renders the preload image link (2 ms)
@mayday-command/portal:test:unit: ✓ renders the spinner script with beforeInteractive strategy (5 ms)
@mayday-command/portal:test:unit: ✓ renders the splash screen markup (3 ms)
@mayday-command/portal:test:unit: ✓ renders the splash logo with the correct asset path (2 ms)
@mayday-command/portal:test:unit: ✓ renders the inline animation styles for the splash screen (2 ms)
@mayday-command/portal:test:unit: ✓ renders the body with the expected base styling (5 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/account/invites.molecule.test.tsx
@mayday-command/portal:test:unit: AccountInvitesForm
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ fetches the invitation list on mount (55 ms)
@mayday-command/portal:test:unit: ✓ renders a row for each pending invitation (25 ms)
@mayday-command/portal:test:unit: ✓ shows an empty state when there are no pending invitations (7 ms)
@mayday-command/portal:test:unit: ✓ shows an error message when the fetch fails (8 ms)
@mayday-command/portal:test:unit: handleAccept
@mayday-command/portal:test:unit: ✓ accepts the invitation and reloads the page (17 ms)
@mayday-command/portal:test:unit: ✓ shows an error message when accepting fails (16 ms)
@mayday-command/portal:test:unit: handleDecline
@mayday-command/portal:test:unit: ✓ declines the invitation and refetches the list (13 ms)
@mayday-command/portal:test:unit: ✓ shows an error message when declining fails (15 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/ticket/[id].test.tsx
@mayday-command/portal:test:unit: TicketPage
@mayday-command/portal:test:unit: ✓ gives the view the ID in the address (39 ms)
@mayday-command/portal:test:unit: ✓ gives the view an empty ID until the router knows it (5 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/proxy.test.ts
@mayday-command/portal:test:unit: proxy
@mayday-command/portal:test:unit: ✓ hands the request to the setup redirect and returns its response (13 ms)
@mayday-command/portal:test:unit: ✓ runs on the page / (1 ms)
@mayday-command/portal:test:unit: ✓ runs on the page /login (1 ms)
@mayday-command/portal:test:unit: ✓ runs on the page /setup/register
@mayday-command/portal:test:unit: ✓ runs on the page /organization/123 (1 ms)
@mayday-command/portal:test:unit: ✓ skips the file /_next/static/chunks/main.js (1 ms)
@mayday-command/portal:test:unit: ✓ skips the file /_next/image (1 ms)
@mayday-command/portal:test:unit: ✓ skips the file /img/logo/logo-horizontal-white.png
@mayday-command/portal:test:unit: ✓ skips the file /robots.txt
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/helpers/ticket-labels.test.ts
@mayday-command/portal:test:unit: ticket labels
@mayday-command/portal:test:unit: ✓ labels the blocked status (3 ms)
@mayday-command/portal:test:unit: ✓ labels the closed status (1 ms)
@mayday-command/portal:test:unit: ✓ labels the locked status (1 ms)
@mayday-command/portal:test:unit: ✓ labels the open status (1 ms)
@mayday-command/portal:test:unit: ✓ labels the pending status (1 ms)
@mayday-command/portal:test:unit: ✓ labels the resolved status (1 ms)
@mayday-command/portal:test:unit: ✓ labels the testing status
@mayday-command/portal:test:unit: ✓ labels the high priority
@mayday-command/portal:test:unit: ✓ labels the low priority
@mayday-command/portal:test:unit: ✓ labels the normal priority (1 ms)
@mayday-command/portal:test:unit: ✓ labels the urgent priority (1 ms)
@mayday-command/portal:test:unit: ✓ labels the bug type (1 ms)
@mayday-command/portal:test:unit: ✓ labels the feature-request type (1 ms)
@mayday-command/portal:test:unit: ✓ labels the general type (1 ms)
@mayday-command/portal:test:unit: ✓ labels the incident type
@mayday-command/portal:test:unit: ✓ labels the question type (1 ms)
@mayday-command/portal:test:unit: ✓ labels the work-request type
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/icons/eye-slash-filled.atom.test.tsx
@mayday-command/portal:test:unit: EyeSlashFilledIcon
@mayday-command/portal:test:unit: ✓ renders the svg with the correct attributes (36 ms)
@mayday-command/portal:test:unit: ✓ applies the classList prop to the svg (6 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/icons/file-import.atom.test.tsx
@mayday-command/portal:test:unit: FileImportIcon
@mayday-command/portal:test:unit: ✓ renders an svg with default size and empty className (39 ms)
@mayday-command/portal:test:unit: ✓ applies custom size and className props (5 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/context/account.context.test.tsx
@mayday-command/portal:test:unit: AccountContext
@mayday-command/portal:test:unit: ✓ provides null as the default value (21 ms)
@mayday-command/portal:test:unit: ✓ provides the value passed to the Provider (3 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/utils/context/organization.context.test.tsx
@mayday-command/portal:test:unit: OrganizationContext
@mayday-command/portal:test:unit: ✓ defaults to no organization, an empty list and a modal opener that does nothing (26 ms)
@mayday-command/portal:test:unit: ✓ gives consumers the value passed to the provider (3 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/atoms/icons/ticket.atom.test.tsx
@mayday-command/portal:test:unit: TicketIcon
@mayday-command/portal:test:unit: ✓ renders an svg with the correct attributes (35 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/templates/external-content.template.test.tsx
@mayday-command/portal:test:unit: ExternalContentTemplate
@mayday-command/portal:test:unit: ✓ renders the PortalTemplate wrapper with the page title (38 ms)
@mayday-command/portal:test:unit: ✓ adds no main landmark of its own, since PortalTemplate already provides one (6 ms)
@mayday-command/portal:test:unit: ✓ renders the page title heading (9 ms)
@mayday-command/portal:test:unit: ✓ renders children content (6 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/account/settings.molecule.test.tsx
@mayday-command/portal:test:unit: AccountSettingsForm
@mayday-command/portal:test:unit: ✓ renders the time zone field with its default value (46 ms)
@mayday-command/portal:test:unit: ✓ renders the language field with its default value (9 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/components/molecules/forms/password/forgot.molecule.test.tsx
@mayday-command/portal:test:unit: PasswordForgotForm
@mayday-command/portal:test:unit: render
@mayday-command/portal:test:unit: ✓ renders the email input and submit button (106 ms)
@mayday-command/portal:test:unit: ✓ does not render any alert by default (6 ms)
@mayday-command/portal:test:unit: submitForm
@mayday-command/portal:test:unit: ✓ calls onFormSubmit when the form is submitted (28 ms)
@mayday-command/portal:test:unit: ✓ sends the email lowercased however it was typed (13 ms)
@mayday-command/portal:test:unit: ✓ shows the API's confirmation and calls onFormResponseReceived on success (14 ms)
@mayday-command/portal:test:unit: ✓ falls back to a default confirmation when the API sends no message (11 ms)
@mayday-command/portal:test:unit: ✓ replaces an earlier error with the confirmation on a later success (18 ms)
@mayday-command/portal:test:unit: ✓ shows the error alert and calls onFormResponseReceived on failure (9 ms)
@mayday-command/portal:test:unit: ✓ shows a fallback error alert on a network failure with no HTTP response (9 ms)
@mayday-command/portal:test:unit: ✓ shows the default error alert when the rejection carries no response or message (9 ms)
@mayday-command/portal:test:unit: ✓ shows a validation error and skips the API call when the form data is missing that field (9 ms)
@mayday-command/portal:test:unit:
@mayday-command/portal:test:unit: PASS tests/unit/pages/admin/accounts/[id].test.tsx
@mayday-command/portal:test:unit: AdminAccountDetailPage
@mayday-command/portal:test:unit: ✓ shows the new role once the role form saves it (23 ms)
@mayday-command/portal:test:unit: loading the account
@mayday-command/portal:test:unit: ✓ shows the account with its role, status and organizations (126 ms)
@mayday-command/portal:test:unit: ✓ says when there is no role and no organization (7 ms)
@mayday-command/portal:test:unit: ✓ waits for the ID, then loads once Next fills it in (10 ms)
@mayday-command/portal:test:unit: ✓ shows an error when the load fails (4 ms)
@mayday-command/portal:test:unit: ✓ shows an error when the load fails (5 ms)
@mayday-command/portal:test:unit: organization roles
@mayday-command/portal:test:unit: ✓ shows the role held in each organization, and the new one once saved (18 ms)
@mayday-command/portal:test:unit: ✓ shows the API's refusal (16 ms)
@mayday-command/portal:test:unit: activating and deactivating
@mayday-command/portal:test:unit: ✓ keeps the organizations, which the reply leaves out (24 ms)
@mayday-command/portal:test:unit: ✓ Deactivate sends the request and shows the result (22 ms)
@mayday-command/portal:test:unit: ✓ Reactivate sends the request and shows the result (20 ms)
@mayday-command/portal:test:unit: ✓ shows an error when it fails, leaving the account as it was (23 ms)
@mayday-command/portal:test:unit: ✓ shows an error when it fails, leaving the account as it was (23 ms)
@mayday-command/portal:test:unit:

@mayday-command/portal:test:unit: =============================== Coverage summary ===============================
@mayday-command/portal:test:unit: Statements : 99.79% ( 11939/11964 )
@mayday-command/portal:test:unit: Branches : 96.72% ( 1566/1619 )
@mayday-command/portal:test:unit: Functions : 100% ( 547/547 )
@mayday-command/portal:test:unit: Lines : 99.79% ( 11939/11964 )
@mayday-command/portal:test:unit: ================================================================================
@mayday-command/portal:test:unit: Test Suites: 116 passed, 116 total
@mayday-command/portal:test:unit: Tests: 858 passed, 858 total
@mayday-command/portal:test:unit: Snapshots: 0 total
@mayday-command/portal:test:unit: Time: 52.292 s
@mayday-command/portal:test:unit: Ran all test suites.

Tasks: 7 successful, 7 total
Cached: 3 cached, 7 total
Time: 56.127s
