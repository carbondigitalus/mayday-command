npm run test:a11y

> mayday-command@0.1.0 test:a11y
> turbo test:a11y

╭────────────────────────────────────────────────────────────────────────────╮
│ │
│ Update available v2.11.14 ≫ v2.11.16 │
│ Changelog: https://github.com/vercel/turborepo/releases/tag/v2.11.16 │
│ Run "npx @turbo/codemod@latest update" to update │
│ │
│ Follow @turborepo for updates: https://x.com/turborepo │
╰────────────────────────────────────────────────────────────────────────────╯

• turbo 2.11.14
• Packages in scope: @mayday-command/a11y-testing, @mayday-command/api, @mayday-command/eslint-config, @mayday-command/jest-config, @mayday-command/portal, @mayday-command/prettier-config, @mayday-command/typescript-config, @mayday-command/utils, @mayday-command/web
• Running test:a11y in 9 packages
• Remote caching disabled

@mayday-command/jest-config:build: cache hit, replaying logs f23a7bb4ee4506ff
@mayday-command/jest-config:build:
@mayday-command/jest-config:build: > @mayday-command/jest-config@0.0.0 build
@mayday-command/jest-config:build: > tsc
@mayday-command/jest-config:build:

@mayday-command/a11y-testing:build: cache miss, executing 1c9b5cef0cbeb226
@mayday-command/utils:build: cache hit, replaying logs 7a9c38283b910d3a
@mayday-command/utils:build:
@mayday-command/utils:build: > @mayday-command/utils@0.0.0 build
@mayday-command/utils:build: > tsc -b -v
@mayday-command/utils:build:
@mayday-command/utils:build: [2:39:20 AM] Projects in this build:
@mayday-command/utils:build: * tsconfig.json
@mayday-command/utils:build:
@mayday-command/utils:build: [2:39:20 AM] Project 'tsconfig.json' is up to date because newest input 'src/schema/AccountSecurity.schema.ts' is older than output 'tsconfig.tsbuildinfo'
@mayday-command/utils:build:

@mayday-command/a11y-testing:build:
@mayday-command/a11y-testing:build: > @mayday-command/a11y-testing@0.0.0 build
@mayday-command/a11y-testing:build: > tsc -b -v
@mayday-command/a11y-testing:build:
@mayday-command/a11y-testing:build: [6:01:18 PM] Projects in this build:
@mayday-command/a11y-testing:build: * tsconfig.json
@mayday-command/a11y-testing:build:
@mayday-command/a11y-testing:build: [6:01:18 PM] Project 'tsconfig.json' is up to date but needs to update timestamps of output files that are older than input files
@mayday-command/a11y-testing:build:
@mayday-command/a11y-testing:build: [6:01:18 PM] Updating output timestamps of project '/Volumes/DevMode/_dev/carbondigital/mayday-command/packages/a11y-testing/tsconfig.json'...
@mayday-command/a11y-testing:build:

@mayday-command/web:test:a11y: cache bypass, force executing b89ccbeb25eef7ef
@mayday-command/portal:test:a11y: cache bypass, force executing 365c41fbe53467fc
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: > @mayday-command/web@0.0.0 test:a11y
@mayday-command/web:test:a11y: > jest --config jest.a11y.config.cjs
@mayday-command/web:test:a11y:
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: > @mayday-command/portal@0.0.0 test:a11y
@mayday-command/portal:test:a11y: > jest --config jest.a11y.config.js
@mayday-command/portal:test:a11y:

@mayday-command/portal:test:a11y: RUNS tests/a11y/keyboard.a11y-spec.ts
PASS tests/a11y/home.a11y-spec.ts (21.236 s)
@mayday-command/web:test:a11y: ● Console
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: console.warn
@mayday-command/web:test:a11y: home, desktop 1280x900: axe could not decide these, so a person should look (1)
@mayday-command/web:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/web:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/web:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/web:test:a11y: - selector: .flex-col.flex > .mb-2
@mayday-command/web:test:a11y: html: <p class="font-bold mb-2 text-white uppercase">Open-source help desk for teams that run their own stack</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(1)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Shared&nbsp;<span class="block text-safetyYellow">Inbox.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(1) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">Inbox.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(2)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Clear&nbsp;<span class="block text-safetyYellow">Owners.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(2) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">Owners.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(3)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Full&nbsp;<span class="block text-safetyYellow">History.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(3) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">History.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .max-w-xl
@mayday-command/web:test:a11y: html: <p class="leading-loose max-w-xl mb-10 text-white">A customer sends a Mayday. Your team picks it up, sees the full conversation, and knows who's handling it. When the customer replies, the conversation continues on the same ticket.</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: #how-it-works > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .tracking-widest.mb-4
@mayday-command/web:test:a11y: html: <p class="font-bold mb-4 text-white text-sm tracking-widest uppercase">Built for support teams</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #how-it-works > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .md\:text-5xl.font-extrabold.text-4xl
@mayday-command/web:test:a11y: html: <h2 class="font-extrabold leading-none text-4xl md:text-5xl text-white uppercase">Every Mayday.<br>Answered.</h2>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #self-hosting > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .tracking-widest.mb-4
@mayday-command/web:test:a11y: html: <p class="font-bold mb-4 text-white tracking-widest uppercase">Readable source. Reviewable upgrades.</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #self-hosting > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .md\:text-5xl.font-extrabold.text-4xl
@mayday-command/web:test:a11y: html: <h2 class="font-extrabold leading-none text-4xl md:text-5xl text-white uppercase">Run your<br>own stack.</h2>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/web:test:a11y: 18 | if (review) {
@mayday-command/web:test:a11y: > 19 | console.warn(review);
@mayday-command/web:test:a11y: | ^
@mayday-command/web:test:a11y: 20 | }
@mayday-command/web:test:a11y: 21 | }
@mayday-command/web:test:a11y: 22 |
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/web:test:a11y: at Object.<anonymous> (tests/a11y/home.a11y-spec.ts:26:9)
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: console.warn
@mayday-command/web:test:a11y: home, tablet 768x1024: axe could not decide these, so a person should look (1)
@mayday-command/web:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/web:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/web:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/web:test:a11y: - selector: .flex-col.flex > .mb-2
@mayday-command/web:test:a11y: html: <p class="font-bold mb-2 text-white uppercase">Open-source help desk for teams that run their own stack</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(1)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Shared&nbsp;<span class="block text-safetyYellow">Inbox.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(1) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">Inbox.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(2)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Clear&nbsp;<span class="block text-safetyYellow">Owners.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(2) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">Owners.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(3)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Full&nbsp;<span class="block text-safetyYellow">History.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(3) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">History.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .max-w-xl
@mayday-command/web:test:a11y: html: <p class="leading-loose max-w-xl mb-10 text-white">A customer sends a Mayday. Your team picks it up, sees the full conversation, and knows who's handling it. When the customer replies, the conversation continues on the same ticket.</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: #how-it-works > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .tracking-widest.mb-4
@mayday-command/web:test:a11y: html: <p class="font-bold mb-4 text-white text-sm tracking-widest uppercase">Built for support teams</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #how-it-works > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .md\:text-5xl.font-extrabold.text-4xl
@mayday-command/web:test:a11y: html: <h2 class="font-extrabold leading-none text-4xl md:text-5xl text-white uppercase">Every Mayday.<br>Answered.</h2>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #self-hosting > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .tracking-widest.mb-4
@mayday-command/web:test:a11y: html: <p class="font-bold mb-4 text-white tracking-widest uppercase">Readable source. Reviewable upgrades.</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #self-hosting > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .md\:text-5xl.font-extrabold.text-4xl
@mayday-command/web:test:a11y: html: <h2 class="font-extrabold leading-none text-4xl md:text-5xl text-white uppercase">Run your<br>own stack.</h2>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/web:test:a11y: 18 | if (review) {
@mayday-command/web:test:a11y: > 19 | console.warn(review);
@mayday-command/web:test:a11y: | ^
@mayday-command/web:test:a11y: 20 | }
@mayday-command/web:test:a11y: 21 | }
@mayday-command/web:test:a11y: 22 |
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/web:test:a11y: at Object.<anonymous> (tests/a11y/home.a11y-spec.ts:31:9)
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: console.warn
@mayday-command/web:test:a11y: home, phone 375x812: axe could not decide these, so a person should look (1)
@mayday-command/web:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/web:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/web:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/web:test:a11y: - selector: .flex-col.flex > .mb-2
@mayday-command/web:test:a11y: html: <p class="font-bold mb-2 text-white uppercase">Open-source help desk for teams that run their own stack</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(1)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Shared&nbsp;<span class="block text-safetyYellow">Inbox.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(1) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">Inbox.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(2)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Clear&nbsp;<span class="block text-safetyYellow">Owners.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(2) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">Owners.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(3)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Full&nbsp;<span class="block text-safetyYellow">History.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(3) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">History.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .max-w-xl
@mayday-command/web:test:a11y: html: <p class="leading-loose max-w-xl mb-10 text-white">A customer sends a Mayday. Your team picks it up, sees the full conversation, and knows who's handling it. When the customer replies, the conversation continues on the same ticket.</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: #how-it-works > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .tracking-widest.mb-4
@mayday-command/web:test:a11y: html: <p class="font-bold mb-4 text-white text-sm tracking-widest uppercase">Built for support teams</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #how-it-works > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .md\:text-5xl.font-extrabold.text-4xl
@mayday-command/web:test:a11y: html: <h2 class="font-extrabold leading-none text-4xl md:text-5xl text-white uppercase">Every Mayday.<br>Answered.</h2>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #self-hosting > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .tracking-widest.mb-4
@mayday-command/web:test:a11y: html: <p class="font-bold mb-4 text-white tracking-widest uppercase">Readable source. Reviewable upgrades.</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #self-hosting > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .md\:text-5xl.font-extrabold.text-4xl
@mayday-command/web:test:a11y: html: <h2 class="font-extrabold leading-none text-4xl md:text-5xl text-white uppercase">Run your<br>own stack.</h2>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/web:test:a11y: 18 | if (review) {
@mayday-command/web:test:a11y: > 19 | console.warn(review);
@mayday-command/web:test:a11y: | ^
@mayday-command/web:test:a11y: 20 | }
@mayday-command/web:test:a11y: 21 | }
@mayday-command/web:test:a11y: 22 |
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/web:test:a11y: at Object.<anonymous> (tests/a11y/home.a11y-spec.ts:36:9)
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: PASS tests/a11y/keyboard.a11y-spec.ts (9.086 s)
@mayday-command/web:test:a11y: PASS tests/a11y/states.a11y-spec.ts (10.175 s)
@mayday-command/web:test:a11y: ● Console
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: console.warn
@mayday-command/web:test:a11y: home, phone 375x812, menu open: axe could not decide these, so a person should look (1)
@mayday-command/web:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/web:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/web:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/web:test:a11y: - selector: .flex-col.flex > .mb-2
@mayday-command/web:test:a11y: html: <p class="font-bold mb-2 text-white uppercase">Open-source help desk for teams that run their own stack</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(1)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Shared&nbsp;<span class="block text-safetyYellow">Inbox.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(1) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">Inbox.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(2)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Clear&nbsp;<span class="block text-safetyYellow">Owners.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(2) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">Owners.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(3)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Full&nbsp;<span class="block text-safetyYellow">History.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(3) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">History.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .max-w-xl
@mayday-command/web:test:a11y: html: <p class="leading-loose max-w-xl mb-10 text-white">A customer sends a Mayday. Your team picks it up, sees the full conversation, and knows who's handling it. When the customer replies, the conversation continues on the same ticket.</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .p-8.right-0.bottom-0 > .flex-col.flex > .tracking-widest.mb-4.text-sm
@mayday-command/web:test:a11y: html: <p class="font-bold mb-4 text-white text-sm tracking-widest uppercase">Built for support teams</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #how-it-works > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .p-8.right-0.bottom-0 > .flex-col.flex > .md\:text-5xl.font-extrabold.text-4xl
@mayday-command/web:test:a11y: html: <h2 class="font-extrabold leading-none text-4xl md:text-5xl text-white uppercase">Every Mayday.<br>Answered.</h2>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #self-hosting > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .p-8.right-0.bottom-0 > .flex-col.flex > .tracking-widest.mb-4
@mayday-command/web:test:a11y: html: <p class="font-bold mb-4 text-white tracking-widest uppercase">Readable source. Reviewable upgrades.</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #self-hosting > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .p-8.right-0.bottom-0 > .flex-col.flex > .md\:text-5xl.font-extrabold.text-4xl
@mayday-command/web:test:a11y: html: <h2 class="font-extrabold leading-none text-4xl md:text-5xl text-white uppercase">Run your<br>own stack.</h2>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/web:test:a11y: 18 | if (review) {
@mayday-command/web:test:a11y: > 19 | console.warn(review);
@mayday-command/web:test:a11y: | ^
@mayday-command/web:test:a11y: 20 | }
@mayday-command/web:test:a11y: 21 | }
@mayday-command/web:test:a11y: 22 |
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/web:test:a11y: at Object.<anonymous> (tests/a11y/states.a11y-spec.ts:20:9)
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: console.warn
@mayday-command/web:test:a11y: home, desktop 1280x900, Project menu open: axe could not decide these, so a person should look (2)
@mayday-command/web:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/web:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/web:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/web:test:a11y: - selector: .overflow-clip
@mayday-command/web:test:a11y: html: <div data-slot="base" class="w-full relative flex flex-col gap-1 p-1 overflow-clip" aria-label="Project">
@mayday-command/web:test:a11y: fix: Fix all of the following:
@mayday-command/web:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/web:test:a11y: 2. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/web:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/web:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/web:test:a11y: - selector: .flex-col.flex > .mb-2
@mayday-command/web:test:a11y: html: <p class="font-bold mb-2 text-white uppercase">Open-source help desk for teams that run their own stack</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(1)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Shared&nbsp;<span class="block text-safetyYellow">Inbox.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(1) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">Inbox.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(2)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Clear&nbsp;<span class="block text-safetyYellow">Owners.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(2) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">Owners.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(3)
@mayday-command/web:test:a11y: html: <span class="flex flex-wrap text-white">Full&nbsp;<span class="block text-safetyYellow">History.</span></span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .flex-wrap.text-white:nth-child(3) > .block.text-safetyYellow
@mayday-command/web:test:a11y: html: <span class="block text-safetyYellow">History.</span>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: .max-w-xl
@mayday-command/web:test:a11y: html: <p class="leading-loose max-w-xl mb-10 text-white">A customer sends a Mayday. Your team picks it up, sees the full conversation, and knows who's handling it. When the customer replies, the conversation continues on the same ticket.</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background image
@mayday-command/web:test:a11y: - selector: #how-it-works > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .tracking-widest.mb-4
@mayday-command/web:test:a11y: html: <p class="font-bold mb-4 text-white text-sm tracking-widest uppercase">Built for support teams</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #how-it-works > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .md\:text-5xl.font-extrabold.text-4xl
@mayday-command/web:test:a11y: html: <h2 class="font-extrabold leading-none text-4xl md:text-5xl text-white uppercase">Every Mayday.<br>Answered.</h2>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #self-hosting > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .tracking-widest.mb-4
@mayday-command/web:test:a11y: html: <p class="font-bold mb-4 text-white tracking-widest uppercase">Readable source. Reviewable upgrades.</p>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y: - selector: #self-hosting > .grid-cols-1.lg\:grid-cols-2.grid > .bg-center.bg-cover.min-h-96 > .bottom-0.p-8.right-0 > .flex-col.flex > .md\:text-5xl.font-extrabold.text-4xl
@mayday-command/web:test:a11y: html: <h2 class="font-extrabold leading-none text-4xl md:text-5xl text-white uppercase">Run your<br>own stack.</h2>
@mayday-command/web:test:a11y: fix: Fix any of the following:
@mayday-command/web:test:a11y: Element's background color could not be determined due to a background gradient
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/web:test:a11y: 18 | if (review) {
@mayday-command/web:test:a11y: > 19 | console.warn(review);
@mayday-command/web:test:a11y: | ^
@mayday-command/web:test:a11y: 20 | }
@mayday-command/web:test:a11y: 21 | }
@mayday-command/web:test:a11y: 22 |
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/web:test:a11y: at Object.<anonymous> (tests/a11y/states.a11y-spec.ts:26:9)
@mayday-command/web:test:a11y:
@mayday-command/web:test:a11y: PASS tests/a11y/document.a11y-spec.ts (5.839 s)

@mayday-command/web:test:a11y: Test Suites: 4 passed, 4 total
@mayday-command/web:test:a11y: Tests: 19 passed, 19 total
@mayday-command/web:test:a11y: Snapshots: 0 total
@mayday-command/web:test:a11y: Time: 46.421 s
@mayday-command/web:test:a11y: Ran PASS tests/a11y/keyboard.a11y-spec.ts (109.691 s)
@mayday-command/portal:test:a11y: PASS tests/a11y/mobile.a11y-spec.ts (40.557 s)
@mayday-command/portal:test:a11y: ● Console
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: account, phone: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #react-aria4989238148-_r_7_
@mayday-command/portal:test:a11y: html: <label data-slot="label" class="absolute pointer-eve..." id="react-aria4989238148..." for="react-aria4989238148...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it's partially obscured by another element
@mayday-command/portal:test:a11y: - selector: #react-aria4989238148-_r_c_
@mayday-command/portal:test:a11y: html: <label data-slot="label" class="absolute pointer-eve..." id="react-aria4989238148..." for="react-aria4989238148...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it's partially obscured by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/mobile.a11y-spec.ts:33:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: ticket, phone: axe could not decide these, so a person should look (2)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .inline-flex[data-slot="base"][aria-label="Ticket sections"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="inline-flex" aria-label="Ticket sections">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: 2. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #_r_f_
@mayday-command/portal:test:a11y: html: <span id="_r_f_" class="relative text-foreground select-none ms-2 text-small">Markdown</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/mobile.a11y-spec.ts:50:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: PASS tests/a11y/titles.a11y-spec.ts (28.135 s)
@mayday-command/portal:test:a11y: PASS tests/a11y/widgets.a11y-spec.ts (41.849 s)
@mayday-command/portal:test:a11y: ● Console
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: profile menu, customer: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .gap-1
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="w-full relative flex flex-col gap-1 p-1 overflow-clip" aria-label="Profile Actions">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/widgets.a11y-spec.ts:43:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: profile menu, admin: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: .gap-1
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="w-full relative flex flex-col gap-1 p-1 overflow-clip" aria-label="Profile Actions">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/widgets.a11y-spec.ts:51:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: organization menu: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .gap-1
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="w-full relative flex flex-col gap-1 p-1 overflow-clip" aria-label="Organization Selection">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/widgets.a11y-spec.ts:58:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: create ticket, first select open: axe could not decide these, so a person should look (3)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .overflow-clip
@mayday-command/portal:test:a11y: html: <div data-slot="listbox" class="w-full relative flex flex-col gap-1 p-1 overflow-clip" id="react-aria2871314798-_r_7_" aria-labelledby="react-aria2871314798-_r_9_">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-labelledby attribute is not well supported, but the elements referenced by aria-labelledby are visible in the page. Verify the label is not necessary.
@mayday-command/portal:test:a11y: 2. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #react-aria2871314798-_r_f_
@mayday-command/portal:test:a11y: html: <label data-slot="label" class="absolute pointer-eve..." id="react-aria2871314798..." for="react-aria2871314798...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #_r_j_
@mayday-command/portal:test:a11y: html: <span id="_r_j_" class="relative text-foreground select-none ms-2 text-small">Markdown</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: 3. duplicate-id-aria (critical): IDs used in ARIA and labels must be unique
@mayday-command/portal:test:a11y: tags: cat.parsing, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-8.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/duplicate-id-aria?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .overflow-clip
@mayday-command/portal:test:a11y: html: <div data-slot="listbox" class="w-full relative flex flex-col gap-1 p-1 overflow-clip" id="react-aria2871314798-_r_7_" aria-labelledby="react-aria2871314798-_r_9_">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Document has multiple elements referenced with ARIA with the same id attribute: react-aria2871314798-_r_7_
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/widgets.a11y-spec.ts:65:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: create ticket, second select open: axe could not decide these, so a person should look (3)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .overflow-clip
@mayday-command/portal:test:a11y: html: <div data-slot="listbox" class="w-full relative flex flex-col gap-1 p-1 overflow-clip" id="react-aria2871314798-_r_n_" aria-labelledby="react-aria2871314798-_r_p_">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-labelledby attribute is not well supported, but the elements referenced by aria-labelledby are visible in the page. Verify the label is not necessary.
@mayday-command/portal:test:a11y: 2. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #_r_j_
@mayday-command/portal:test:a11y: html: <span id="_r_j_" class="relative text-foreground select-none ms-2 text-small">Markdown</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #react-aria2871314798-_r_p_
@mayday-command/portal:test:a11y: html: <label data-slot="label" class="block absolute flex-..." id="react-aria2871314798...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: 3. duplicate-id-aria (critical): IDs used in ARIA and labels must be unique
@mayday-command/portal:test:a11y: tags: cat.parsing, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-8.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/duplicate-id-aria?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .overflow-clip
@mayday-command/portal:test:a11y: html: <div data-slot="listbox" class="w-full relative flex flex-col gap-1 p-1 overflow-clip" id="react-aria2871314798-_r_n_" aria-labelledby="react-aria2871314798-_r_p_">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Document has multiple elements referenced with ARIA with the same id attribute: react-aria2871314798-_r_n_
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/widgets.a11y-spec.ts:74:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: account role select open: axe could not decide these, so a person should look (3)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="People"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="People" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: .gap-1
@mayday-command/portal:test:a11y: html: <div data-slot="listbox" class="w-full relative flex flex-col gap-1 p-1 overflow-clip" id="react-aria5634449256-_r_f_" aria-labelledby="react-aria5634449256-_r_h_">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-labelledby attribute is not well supported, but the elements referenced by aria-labelledby are visible in the page. Verify the label is not necessary.
@mayday-command/portal:test:a11y: 2. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #react-aria5634449256-_r_j_
@mayday-command/portal:test:a11y: html: <div id="react-aria5634449256-_r_j_" data-slot="description" class="text-tiny text-foreground-400">Customers get their roles from their organizations.</div>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .border-b-4
@mayday-command/portal:test:a11y: html: <h2 class="border-b-4 border-safetyYellow font-bold mb-3 pb-2 text-black text-lg">Organizations</h2>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .page-content > p
@mayday-command/portal:test:a11y: html: <p>This account does not belong to any organizations.</p>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: 3. duplicate-id-aria (critical): IDs used in ARIA and labels must be unique
@mayday-command/portal:test:a11y: tags: cat.parsing, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-8.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/duplicate-id-aria?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .gap-1
@mayday-command/portal:test:a11y: html: <div data-slot="listbox" class="w-full relative flex flex-col gap-1 p-1 overflow-clip" id="react-aria5634449256-_r_f_" aria-labelledby="react-aria5634449256-_r_h_">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Document has multiple elements referenced with ARIA with the same id attribute: react-aria5634449256-_r_f_
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/widgets.a11y-spec.ts:81:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: success alert: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="People"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="People">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/widgets.a11y-spec.ts:106:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: error alert: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .lg\:w-3\/12
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="inline-flex lg:w-3/12 w-full account-page-tabs" aria-label="Options">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/widgets.a11y-spec.ts:117:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: PASS tests/a11y/ticket.a11y-spec.ts (18.778 s)
@mayday-command/portal:test:a11y: ● Console
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: my tickets: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"][data-open="true"][data-slot="base"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/ticket.a11y-spec.ts:57:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: create ticket: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #_r_j_
@mayday-command/portal:test:a11y: html: <span id="_r_j_" class="relative text-foreground select-none ms-2 text-small">Markdown</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/ticket.a11y-spec.ts:66:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: create ticket, empty submit: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #react-aria9812003707-_r_e_
@mayday-command/portal:test:a11y: html: <input data-slot="input" data-type="text" class="w-full font-normal b..." aria-required="true" placeholder="Ex. The printer is o..." tabindex="0" id="react-aria9812003707..." aria-labelledby="react-aria9812003707..." type="text" value="" name="subject" aria-invalid="true" ...>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element has no value; test color contrast with a value entered
@mayday-command/portal:test:a11y: - selector: span[role="alert"]
@mayday-command/portal:test:a11y: html: <span role="alert">Please enter a subject.</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #ticket-body-label
@mayday-command/portal:test:a11y: html: <span class="font-bold text-greenDarkest text-md" id="ticket-body-label">Message</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #_r_j_
@mayday-command/portal:test:a11y: html: <span id="_r_j_" class="relative text-foreground select-none ms-2 text-small">Markdown</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .px-4.min-w-20.bg-black
@mayday-command/portal:test:a11y: html: <button type="button" tabindex="0" data-react-aria-pres...="true" class="z-0 group relative i...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .gap-2.flex-col.flex:nth-child(7) > .text-default-500.text-sm
@mayday-command/portal:test:a11y: html: <p class="text-sm text-default-500">Up to 5 files of 5 MB each: PNG, JPEG, PDF, text, JSON or Word.</p>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .lg\:w-1\/2
@mayday-command/portal:test:a11y: html: <button type="submit" tabindex="0" data-react-aria-pres...="true" class="z-0 group relative i...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/ticket.a11y-spec.ts:74:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: create ticket, refused attachment: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #_r_j_
@mayday-command/portal:test:a11y: html: <span id="_r_j_" class="relative text-foreground select-none ms-2 text-small">Markdown</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/ticket.a11y-spec.ts:82:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: ticket, conversation: axe could not decide these, so a person should look (2)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .inline-flex[data-slot="base"][aria-label="Ticket sections"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="inline-flex" aria-label="Ticket sections">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: 2. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #_r_f_
@mayday-command/portal:test:a11y: html: <span id="_r_f_" class="relative text-foreground select-none ms-2 text-small">Markdown</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/ticket.a11y-spec.ts:88:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: ticket, reply editor focused: axe could not decide these, so a person should look (2)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .inline-flex[data-slot="base"][aria-label="Ticket sections"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="inline-flex" aria-label="Ticket sections">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: 2. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #_r_f_
@mayday-command/portal:test:a11y: html: <span id="_r_f_" class="relative text-foreground select-none ms-2 text-small">Markdown</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/ticket.a11y-spec.ts:95:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: ticket, attachments tab: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .inline-flex[data-slot="base"][aria-label="Ticket sections"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="inline-flex" aria-label="Ticket sections">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/ticket.a11y-spec.ts:103:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: ticket, details tab: axe could not decide these, so a person should look (2)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .inline-flex[data-slot="base"][aria-label="Ticket sections"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="inline-flex" aria-label="Ticket sections">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: 2. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #_r_f_
@mayday-command/portal:test:a11y: html: <span id="_r_f_" class="relative text-foreground select-none ms-2 text-small">Markdown</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/ticket.a11y-spec.ts:106:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: ticket, locked: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[data-slot="base"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="inline-flex" aria-label="Ticket sections">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/ticket.a11y-spec.ts:112:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: PASS tests/a11y/admin.a11y-spec.ts (15.147 s)
@mayday-command/portal:test:a11y: ● Console
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: admin accounts: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="People"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="People" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/admin.a11y-spec.ts:28:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: admin account: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="People"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="People" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/admin.a11y-spec.ts:37:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: admin departments: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="People"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="People" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/admin.a11y-spec.ts:46:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: admin create department: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="People"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="People" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/admin.a11y-spec.ts:55:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: admin department, members: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="People"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="People" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: .mb-4[aria-label="Department sections"][data-slot="base"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="inline-flex mb-4" aria-label="Department sections">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/admin.a11y-spec.ts:70:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: admin tags: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="People"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="People">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/admin.a11y-spec.ts:74:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: admin create tag: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="People"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="People">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/admin.a11y-spec.ts:83:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: admin tag: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="People"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="People">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/admin.a11y-spec.ts:92:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: PASS tests/a11y/staff.a11y-spec.ts (12.568 s)
@mayday-command/portal:test:a11y: ● Console
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: department tickets: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"][data-open="true"][data-slot="base"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/staff.a11y-spec.ts:43:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: staff ticket: axe could not decide these, so a person should look (2)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: .inline-flex[aria-label="Ticket sections"][data-slot="base"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="inline-flex" aria-label="Ticket sections">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: 2. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #_r_k_
@mayday-command/portal:test:a11y: html: <span id="_r_k_" class="relative text-foreground select-none ms-2 text-small">Markdown</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #_r_n_
@mayday-command/portal:test:a11y: html: <span id="_r_n_" class="relative text-foreground select-none ms-2 text-medium">Internal note: customers cannot see it</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/staff.a11y-spec.ts:54:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: staff ticket, internal note: axe could not decide these, so a person should look (2)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: .inline-flex[aria-label="Ticket sections"][data-slot="base"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="inline-flex" aria-label="Ticket sections">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: 2. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: a[href$="mine"]
@mayday-command/portal:test:a11y: html: <a class="relative items-cente..." href="/ticket/mine" tabindex="0" data-react-aria-pres...="true" role="link">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .border-t-2 > p
@mayday-command/portal:test:a11y: html: <p class="font-bold text-black text-sm">1 attachment</p>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: li > .decoration-2.decoration-safetyYellow.underline
@mayday-command/portal:test:a11y: html: <a class="relative inline-flex..." href="http://localhost:317..." target="_blank" rel="noopener noreferrer" tabindex="0" data-react-aria-pres...="true" role="link">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: li > .text-default-500.text-sm
@mayday-command/portal:test:a11y: html: <span class="text-default-500 text-sm">(1 KB)</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #_r_k_
@mayday-command/portal:test:a11y: html: <span id="_r_k_" class="relative text-foreground select-none ms-2 text-small">Markdown</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #_r_n_
@mayday-command/portal:test:a11y: html: <span id="_r_n_" class="relative text-foreground select-none ms-2 text-medium">Internal note: customers cannot see it</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #react-aria2852038666-_r_1m_
@mayday-command/portal:test:a11y: html: <span data-slot="value" class="text-foreground-500 font-normal w-full text-start text-small truncate group-data-[has-value=true]:text-default-foreground" id="react-aria2852038666-_r_1m_">Normal</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #react-aria2852038666-_r_1q_
@mayday-command/portal:test:a11y: html: <label data-slot="label" class="block absolute flex-..." id="react-aria2852038666...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #react-aria2852038666-_r_1u_
@mayday-command/portal:test:a11y: html: <span data-slot="value" class="text-foreground-500 font-normal w-full text-start text-small truncate group-data-[has-value=true]:text-default-foreground" id="react-aria2852038666-_r_1u_">General</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/staff.a11y-spec.ts:65:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: ticket list, filter open: axe could not decide these, so a person should look (3)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"][data-slot="base"][data-open="true"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: - selector: .gap-1
@mayday-command/portal:test:a11y: html: <div data-slot="listbox" class="w-full relative flex flex-col gap-1 p-1 overflow-clip" id="react-aria2045523020-_r_f_" aria-labelledby="react-aria2045523020-_r_h_">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-labelledby attribute is not well supported, but the elements referenced by aria-labelledby are visible in the page. Verify the label is not necessary.
@mayday-command/portal:test:a11y: 2. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #react-aria2045523020-_r_p_
@mayday-command/portal:test:a11y: html: <label data-slot="label" class="block absolute flex-..." id="react-aria2045523020...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #react-aria2045523020-_r_t_
@mayday-command/portal:test:a11y: html: <span data-slot="value" class="text-foreground-500 font-normal w-full text-start text-small truncate group-data-[has-value=true]:text-default-foreground" id="react-aria2045523020-_r_t_">Any</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #react-aria2045523020-_r_11_
@mayday-command/portal:test:a11y: html: <label data-slot="label" class="block absolute flex-..." id="react-aria2045523020...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #react-aria2045523020-_r_15_
@mayday-command/portal:test:a11y: html: <span data-slot="value" class="text-foreground-500 font-normal w-full text-start text-small truncate group-data-[has-value=true]:text-default-foreground" id="react-aria2045523020-_r_15_">Any</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #react-aria2045523020-_r_19_
@mayday-command/portal:test:a11y: html: <label data-slot="label" class="block absolute flex-..." id="react-aria2045523020...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #react-aria2045523020-_r_1d_
@mayday-command/portal:test:a11y: html: <span data-slot="value" class="text-foreground-500 font-normal w-full text-start text-small truncate group-data-[has-value=true]:text-default-foreground" id="react-aria2045523020-_r_1d_">Any</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: 3. duplicate-id-aria (critical): IDs used in ARIA and labels must be unique
@mayday-command/portal:test:a11y: tags: cat.parsing, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-8.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/duplicate-id-aria?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .gap-1
@mayday-command/portal:test:a11y: html: <div data-slot="listbox" class="w-full relative flex flex-col gap-1 p-1 overflow-clip" id="react-aria2045523020-_r_f_" aria-labelledby="react-aria2045523020-_r_h_">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Document has multiple elements referenced with ARIA with the same id attribute: react-aria2045523020-_r_f_
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/staff.a11y-spec.ts:75:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: ticket list, nothing found: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: div[aria-label="Tickets"]
@mayday-command/portal:test:a11y: html: <div data-slot="base" aria-label="Tickets" data-open="true">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/staff.a11y-spec.ts:83:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: PASS tests/a11y/organization.a11y-spec.ts (9.695 s)
@mayday-command/portal:test:a11y: ● Console
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: organization, details: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .lg\:w-3\/12
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="inline-flex lg:w-3/12 w-full account-page-tabs" aria-label="Options">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/organization.a11y-spec.ts:35:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: organization, members: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .lg\:w-3\/12
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="inline-flex lg:w-3/12 w-full account-page-tabs" aria-label="Options">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/organization.a11y-spec.ts:51:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: organization, logo upload error: axe could not decide these, so a person should look (2)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .lg\:w-3\/12
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="inline-flex lg:w-3/12 w-full account-page-tabs" aria-label="Options">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y: 2. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #react-aria4485747850-_r_p_
@mayday-command/portal:test:a11y: html: <input data-slot="input" data-has-end-content="true" class="w-full font-normal b..." readonly="" placeholder="Click to select an i..." tabindex="0" id="react-aria4485747850..." aria-labelledby="react-aria4485747850..." type="text" value="logo.png" data-filled="true" data-filled-within="true">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .appearance-none
@mayday-command/portal:test:a11y: html: <button type="submit" data-react-aria-pres...="true" class="z-0 group relative i..." tabindex="0" data-focus="true">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .my-5
@mayday-command/portal:test:a11y: html: <h2 class="font-bold my-5 text-2xl text-greenDarkest">Current Logo Preview</h2>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/organization.a11y-spec.ts:61:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: organization, delete confirmation: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. aria-prohibited-attr (serious): Elements must only use permitted ARIA attributes
@mayday-command/portal:test:a11y: tags: cat.aria, wcag2a, wcag412, EN-301-549, EN-9.4.1.2, RGAAv4, RGAA-7.1.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/aria-prohibited-attr?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .lg\:w-3\/12
@mayday-command/portal:test:a11y: html: <div data-slot="base" class="inline-flex lg:w-3/12 w-full account-page-tabs" aria-label="Options">
@mayday-command/portal:test:a11y: fix: Fix all of the following:
@mayday-command/portal:test:a11y: aria-label attribute is not well supported on "div" elements with no valid role attribute.
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/organization.a11y-spec.ts:70:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: PASS tests/a11y/login.a11y-spec.ts (8.234 s)
@mayday-command/portal:test:a11y: ● Console
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: login, empty submit: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .mt-2
@mayday-command/portal:test:a11y: html: <button type="submit" tabindex="0" data-react-aria-pres...="true" class="z-0 group relative i..." data-hover="true">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .flex-wrap
@mayday-command/portal:test:a11y: html: <div class="flex flex-wrap gap-x-2 items-center justify-center my-2">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/login.a11y-spec.ts:31:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: login, wrong password: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .mt-2
@mayday-command/portal:test:a11y: html: <button type="submit" tabindex="0" data-react-aria-pres...="true" class="z-0 group relative i..." data-focus="true">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .flex-wrap
@mayday-command/portal:test:a11y: html: <div class="flex flex-wrap gap-x-2 items-center justify-center my-2">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: a[href$="forgot"]
@mayday-command/portal:test:a11y: html: <a class="relative inline-flex..." href="/password/forgot" tabindex="0" data-react-aria-pres...="true" role="link">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it's partially obscured by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/login.a11y-spec.ts:41:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: PASS tests/a11y/account.a11y-spec.ts (9.084 s)
@mayday-command/portal:test:a11y: ● Console
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: account profile: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #react-aria91566781-_r_7_
@mayday-command/portal:test:a11y: html: <label data-slot="label" class="absolute pointer-eve..." id="react-aria91566781-_..." for="react-aria91566781-_...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it's partially obscured by another element
@mayday-command/portal:test:a11y: - selector: #react-aria91566781-_r_c_
@mayday-command/portal:test:a11y: html: <label data-slot="label" class="absolute pointer-eve..." id="react-aria91566781-_..." for="react-aria91566781-_...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it's partially obscured by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/account.a11y-spec.ts:22:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: account security: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #react-aria2535814454-_r_7_
@mayday-command/portal:test:a11y: html: <label data-slot="label" class="absolute pointer-eve..." id="react-aria2535814454..." for="react-aria2535814454...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it's partially obscured by another element
@mayday-command/portal:test:a11y: - selector: #react-aria2535814454-_r_c_
@mayday-command/portal:test:a11y: html: <label data-slot="label" class="absolute pointer-eve..." id="react-aria2535814454..." for="react-aria2535814454...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it's partially obscured by another element
@mayday-command/portal:test:a11y: - selector: #react-aria2535814454-_r_h_
@mayday-command/portal:test:a11y: html: <label data-slot="label" class="absolute pointer-eve..." id="react-aria2535814454..." for="react-aria2535814454...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it's partially obscured by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/account.a11y-spec.ts:42:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: PASS tests/a11y/password.a11y-spec.ts (7.812 s)
@mayday-command/portal:test:a11y: ● Console
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: forgot password, after sending: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .mt-2
@mayday-command/portal:test:a11y: html: <button type="submit" tabindex="0" data-react-aria-pres...="true" class="z-0 group relative i..." data-focus="true">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .flex-wrap
@mayday-command/portal:test:a11y: html: <div class="flex flex-wrap gap-x-2 items-center justify-center my-2">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: a[href$="forgot"]
@mayday-command/portal:test:a11y: html: <a class="relative inline-flex..." href="/password/forgot" tabindex="0" data-react-aria-pres...="true" role="link">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it's partially obscured by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/password.a11y-spec.ts:32:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: reset password, refused link: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .mt-2
@mayday-command/portal:test:a11y: html: <button type="submit" tabindex="0" data-react-aria-pres...="true" class="z-0 group relative i..." data-focus="true">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .flex-wrap
@mayday-command/portal:test:a11y: html: <div class="flex flex-wrap gap-x-2 items-center justify-center my-2">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: a[href$="forgot"]
@mayday-command/portal:test:a11y: html: <a class="relative inline-flex..." href="/password/forgot" tabindex="0" data-react-aria-pres...="true" role="link">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it's partially obscured by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/password.a11y-spec.ts:50:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: PASS tests/a11y/register.a11y-spec.ts (6.232 s)
@mayday-command/portal:test:a11y: ● Console
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: register, empty submit: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #react-aria-_R_9eja6H4_ > span
@mayday-command/portal:test:a11y: html: <span role="alert">Password must be 12-60 characters and include an uppercase letter, a lowercase letter, a number, and a special character.</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: #react-aria-_R_beja6_
@mayday-command/portal:test:a11y: html: <input data-slot="input" data-has-end-content="true" data-type="password" class="w-full font-normal b..." type="password" aria-required="true" placeholder="Enter your password" tabindex="0" id="react-aria-_R_beja6_" aria-labelledby="react-aria-_R_beja6H..." name="passwordConfirm" value="" ...>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element has no value; test color contrast with a value entered
@mayday-command/portal:test:a11y: - selector: #react-aria-_R_beja6H4_ > span
@mayday-command/portal:test:a11y: html: <span role="alert">Please confirm your password.</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .mt-2
@mayday-command/portal:test:a11y: html: <button type="submit" tabindex="0" data-react-aria-pres...="true" class="z-0 group relative i...">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .flex-wrap
@mayday-command/portal:test:a11y: html: <div class="flex flex-wrap gap-x-2 items-center justify-center my-2">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/register.a11y-spec.ts:31:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: PASS tests/a11y/dashboard.a11y-spec.ts (5.719 s)
@mayday-command/portal:test:a11y: ● Console
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: dashboard, onboarding modal: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: .bg-greenDarkest.text-sandLight.h-8
@mayday-command/portal:test:a11y: html: <span class="flex font-bold h-8 items-center justify-center rounded-full w-8 bg-greenDarkest text-sandLight">✓</span>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element content contains only non-text characters
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at scanPage (tests/a11y/support/scan-page.ts:83:5)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/dashboard.a11y-spec.ts:30:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: PASS tests/a11y/verify-email.a11y-spec.ts
@mayday-command/portal:test:a11y: ● Console
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: console.warn
@mayday-command/portal:test:a11y: verify email, wrong code: axe could not decide these, so a person should look (1)
@mayday-command/portal:test:a11y: 1. color-contrast (serious): Elements must meet minimum color contrast ratio thresholds
@mayday-command/portal:test:a11y: tags: cat.color, wcag2aa, wcag143, TTv5, TT13.c, EN-301-549, EN-9.1.4.3, ACT, RGAAv4, RGAA-3.2.1
@mayday-command/portal:test:a11y: read: https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=webdriverjs
@mayday-command/portal:test:a11y: - selector: #react-aria-_R_6eja6_
@mayday-command/portal:test:a11y: html: <input data-slot="input" data-type="text" class="w-full font-normal b..." type="text" aria-required="true" autocomplete="one-time-code" maxlength="6" placeholder="Enter your code" inputmode="numeric" tabindex="0" id="react-aria-_R_6eja6_" aria-labelledby="react-aria-_R_6eja6H..." value="000000" ...>
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y: - selector: .mt-2
@mayday-command/portal:test:a11y: html: <button type="submit" tabindex="0" data-react-aria-pres...="true" class="z-0 group relative i..." data-focus="true">
@mayday-command/portal:test:a11y: fix: Fix any of the following:
@mayday-command/portal:test:a11y: Element's background color could not be determined because it is overlapped by another element
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: 17 | const review = (0, report_1.assertAccessible)(label, results);
@mayday-command/portal:test:a11y: 18 | if (review) {
@mayday-command/portal:test:a11y: > 19 | console.warn(review);
@mayday-command/portal:test:a11y: | ^
@mayday-command/portal:test:a11y: 20 | }
@mayday-command/portal:test:a11y: 21 | }
@mayday-command/portal:test:a11y: 22 |
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: at scan (../../packages/a11y-testing/dist/scan.js:19:17)
@mayday-command/portal:test:a11y: at Object.<anonymous> (tests/a11y/verify-email.a11y-spec.ts:36:9)
@mayday-command/portal:test:a11y:
@mayday-command/portal:test:a11y: PASS tests/a11y/setup.a11y-spec.ts
@mayday-command/portal:test:a11y: PASS tests/a11y/invitation.a11y-spec.ts
@mayday-command/portal:test:a11y: PASS tests/a11y/not-found.a11y-spec.ts

@mayday-command/portal:test:a11y: Test Suites: 17 passed, 17 total
@mayday-command/portal:test:a11y: Tests: 133 passed, 133 total
@mayday-command/portal:test:a11y: Snapshots: 0 total
@mayday-command/portal:test:a11y: Time: 329.745 s
@mayday-command/portal:test:a11y: Ran all test suites.

Tasks: 5 successful, 5 total
Cached: 2 cached, 5 total
Time: 5m39.838s
