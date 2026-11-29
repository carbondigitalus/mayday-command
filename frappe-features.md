# Frappe Helpdesk feature inventory

Crawled on 2026-11-27 from the 56 URLs in `frappe-links.md`.

Features and configuration capabilities are paraphrased from each retrieved article. Repeated features remain under each source page. Navigation belonging to the documentation website is excluded. Screenshot/video-only details were not independently transcribed; the inventory covers the retrieved article text. Version qualifiers and notable restrictions are retained.

Coverage: 55 URLs returned HTTP 200; one returned HTTP 500. Three listed URLs redirected to Installation. The `customer.md` URL is the Markdown representation of Customer.

## 1. Installation

Source: [https://docs.frappe.io/helpdesk](https://docs.frappe.io/helpdesk)

Fetch result: HTTP 200. Redirected to [https://docs.frappe.io/helpdesk/installation](https://docs.frappe.io/helpdesk/installation).

- One-click managed installation on Frappe Cloud.
- Marketplace installation on an existing Frappe Cloud site.
- Self-hosted production deployment through the easy-install script, with project, email, image, version and site configuration.
- Development installation guidance through the source repository.
- Installation alongside an existing self-hosted ERPNext site through Bench.

## 2. Agent

Source: [https://docs.frappe.io/helpdesk/agent](https://docs.frappe.io/helpdesk/agent)

Fetch result: HTTP 200.

- Manage tickets from creation through resolution, including replies, status changes and resolution records.
- Communicate with customers; the page mentions email and chat as agent responsibilities without detailing a separate chat integration.
- Collaborate through internal notes, escalation and specialist assistance.
- Read and contribute knowledge-base solutions.
- Track agent performance through response time, resolution time, satisfaction and ticket volume metrics.
- Invite agents from the Agents page using their email address; an outgoing email account is required.
- Let invitees set a password through an emailed link and then sign in.
- Organize support work around technical, billing, product and general inquiries.

## 3. AI Agents (MCP and frappectl)

Source: [https://docs.frappe.io/helpdesk/ai-agents](https://docs.frappe.io/helpdesk/ai-agents)

Fetch result: HTTP 200.

- Connect AI assistants through MCP or the frappectl CLI; both connection methods are documented for version 16.
- Let assistants find tickets, read conversations, explain SLAs, draft replies, add comments, assign tickets and manage tags.
- Ask reporting questions, including historical SLA breaches.
- Authorize MCP access through the site's login and consent flow at /api/v2/mcp.
- Let System Managers enable or disable MCP and supply site-specific Agent Instructions.
- Authenticate frappectl to a site and supply the bundled frappe-helpdesk skill to coding assistants.
- Constrain assistant access to the connected user's permissions.
- Documented action constraints: replies send customer email; ticket merges are irreversible.

## 4. Assignment Rule

Source: [https://docs.frappe.io/helpdesk/assignment-rule](https://docs.frappe.io/helpdesk/assignment-rule)

Fetch result: HTTP 200.

- Automatically assign tickets when configurable conditions match.
- Name and describe assignment rules and select eligible users.
- Build nested conditions for assignment and unassignment.
- Distribute tickets by rotation or by the smallest workload.
- Limit rule activity to selected days through an assignment schedule.

## 5. Bulk Actions

Source: [https://docs.frappe.io/helpdesk/bulk-actions](https://docs.frappe.io/helpdesk/bulk-actions)

Fetch result: HTTP 200.

- Select individual tickets, contiguous ranges with Shift, or every ticket loaded on the page; clear selection from the action bar.
- Send a shared reply to selected tickets.
- Assign multiple tickets to one or more agents while preserving existing assignees.
- See agent availability during bulk assignment.
- Update one standard or custom field across selected tickets, including status, priority, team and type.
- Run field updates for 20 or more tickets in the background, with completion feedback.
- Export selected tickets or the full list as Excel or CSV.
- Allow Agent Managers to permanently delete selected tickets after confirmation.

## 6. Command Palette

Source: [https://docs.frappe.io/helpdesk/command-palette](https://docs.frappe.io/helpdesk/command-palette)

Fetch result: HTTP 200.

- Open keyboard-driven search and actions with Cmd/Ctrl + K or sidebar Search; close with Escape.
- Search subjects, descriptions, emails and internal comments after two characters; show matching ticket numbers and statuses.
- Open the matching email or comment directly, or jump to a ticket by number.
- Continue in full search or create a ticket with the search text as its subject.
- Show recently opened tickets before a query is entered.
- Navigate to Home, Dashboard, Tickets, Knowledge Base, Customers and Contacts.
- Create tickets and articles from the palette.
- Change theme or availability, open settings or keyboard shortcuts, and log out.
- Change a ticket's status, priority, team or type.
- Assign tickets to an agent or yourself; add or remove tags.
- Comment, reply, insert a saved reply or merge the current ticket.
- Navigate to adjacent tickets and copy the ticket number or URL.
- Search directly for a specific action or value, such as setting Urgent priority.
- Filter the ticket list by status, priority or your assignments; switch views or clear filters.

## 7. Comment

Source: [https://docs.frappe.io/helpdesk/comment](https://docs.frappe.io/helpdesk/comment)

Fetch result: HTTP 200.

- Keep internal ticket discussions and notes visible to agents.
- Mention agents using @ with username suggestions and targeted notifications.
- Store investigation details, action items and milestones in the ticket conversation.
- Compose and submit comments directly from the ticket page.

## 8. Contact

Source: [https://docs.frappe.io/helpdesk/contact](https://docs.frappe.io/helpdesk/contact)

Fetch result: HTTP 200.

- Create contacts with required email and first name, optional surname, phone and customer membership.
- Optionally invite a new contact as a portal user through an emailed password-setting link.
- Associate one contact with multiple customer organizations; manage membership from the Customer page.
- Show contact photo, name, primary email/phone, time-zone-derived country, organization links and invitation status.
- Edit names, photo, time zone and multiple email addresses or phone numbers; designate primary values and show unsaved changes.
- Invite existing contacts as HD Customer users, resend pending or expired invitations, and send password-reset emails.
- Delete a contact with confirmation; optionally delete linked tickets, or preserve them with the contact reference removed.
- Show average feedback and review count, breached SLA count, average first-response time and average resolution time.
- Search contact tickets by ID or subject; filter by status, priority and customer when applicable.
- Show ticket ID, subject, status, priority, response, resolution and assignees; open tickets in a new tab.
- Browse feedback with All, Latest, Positive and Negative options and links to the reviewed tickets.
- Require organization selection when a multi-organization contact raises a portal ticket.

## 9. Custom Actions

Source: [https://docs.frappe.io/helpdesk/custom-actions](https://docs.frappe.io/helpdesk/custom-actions)

Fetch result: HTTP 200.

- Extend ticket pages with HD Form Scripts for external integrations, ticket updates or related-document creation.
- Add standalone buttons, grouped menu actions, labelled dropdowns or combinations of these.
- Customize button variants, colors and Tailwind classes; optionally hide group labels.
- Read current ticket data through doc and conditionally expose actions.
- Show confirmation dialogs, including HTML content and callbacks that dismiss the dialog.
- Update ticket fields through updateField, navigate with router and call server endpoints with call.
- Display success, error or informational toasts; retain support for the older createToast wrapper.
- Enable scripts separately for agent tickets, customer tickets, new-ticket forms and knowledge-base pages.
- Use call, router and dialogs on ticket and new-ticket pages; updateField and toast helpers apply to existing tickets, while applyFilters applies to new-ticket forms.
- Add knowledge-base header buttons and links through scripts that run for every reader.
- Retain compatibility with older grouped-action items keys and dialog callback signatures.

## 10. Managing Tickets with ease (Views)

Source: [https://docs.frappe.io/helpdesk/custom-views](https://docs.frappe.io/helpdesk/custom-views)

Fetch result: HTTP 200.

- Use standard SLA Due, My Feedback, Recently Assigned Tickets and Pending Tickets views.
- Hide standard views from the sidebar; standard views cannot be deleted.
- Save combinations of filters, sorting and columns for agents and customers.
- Set a personal default view and keep saved or sidebar-accessible private views.
- Share public views with all agents; only Agent Managers can create, edit, delete or change their public/private status.
- Use @me in assignee filters so a shared view resolves to the current user.
- Keep customer portal saved views private to their creator.
- Apply bulk reply, assignment, editing, export and deletion from ticket lists.
- Export selected or all tickets; restrict ticket deletion to Agent Managers.
- Use grouped summaries with ticket counts and aggregates.

## 11. Customer

Source: [https://docs.frappe.io/helpdesk/customer](https://docs.frappe.io/helpdesk/customer)

Fetch result: HTTP 200.

- Create customer organizations and optionally create/invite their primary contact at the same time.
- Display organization logo, name, domain, country and the primary contact's email and phone.
- Edit logo, name, customer type, country and domain, with an unsaved-changes indicator.
- Delete customers after confirmation; optionally delete linked tickets or retain them without the customer reference.
- Show desktop analytics for average feedback/review count, breached SLAs, first-response time and resolution time.
- Search organization tickets by ID or subject and filter by status, priority and contact.
- Display ticket details and open a ticket in a new tab.
- Invite existing or new contacts by email as HD Customer members or HD Customer Manager managers.
- Link existing contacts instead of duplicating them; create and invite new contacts as users.
- Inspect and revoke pending invitations.
- Choose a primary contact, who is always a manager, and support multiple managers per organization.
- Promote contacts to manager or remove manager access; managers see all organization tickets while members see their own.
- Remove organization membership without deleting the contact or other memberships.
- Allow a contact to belong to multiple organizations; require customer selection for multi-organization portal ticket creation.
- Expose organization management through the customer portal.

## 12. Customer Management

Source: [https://docs.frappe.io/helpdesk/customer-organizations](https://docs.frappe.io/helpdesk/customer-organizations)

Fetch result: HTTP 200.

- Provide synchronized organization/member management between the customer portal and the agent portal's customer records.
- Support Owner, Manager and Member roles; owners are primary contacts and retain manager capabilities.
- Let members view their organization and their own tickets; let managers view every ticket for organizations they manage.
- Allow different roles for the same contact across different organizations.
- Configure customer landing pages: knowledge base or ticket list; preserve manually customized role home pages.
- Optionally make the public knowledge base the guest landing page; reject this setting while the knowledge base is private.
- Control public signup through Website Settings; expose the switch only to users allowed to change those settings.
- Let System Managers and Agent Managers independently enable organization management and member invitations; both default to off.
- Show organization email, domain and country, searchable membership, role filters, pending invite information and manager-visible last-seen data.
- List accessible organization tickets with subject search and incremental loading.
- Provide a searchable organization selector with roles, member counts and accessible-ticket counts for multi-organization contacts.
- Invite multiple comma-separated email addresses as members or managers; manager invitations also require organization-management permission.
- Create contacts and portal logins through invitations; show pending status and expire invitations after three days.
- Cancel invitations, invalidate their links and email cancellation notices.
- Change member/manager roles with confirmation while preventing changes to the current user's role or the owner's role.
- Remove members without deleting contacts or their own tickets; prevent removing yourself or the owner.
- Upload, replace or remove the organization logo and synchronize it to the customer record; logo files are public.
- Enforce portal management settings on server requests as well as hiding UI controls.
- Restrict customer managers to portal operations rather than direct customer-record editing through Desk or REST.
- Offer Settings on desktop; organization settings are not available on phones.

## 13. Customer portal (unavailable)

Source: [https://docs.frappe.io/helpdesk/customer-portal](https://docs.frappe.io/helpdesk/customer-portal)

Fetch result: HTTP 500.

- No features could be extracted: the server returned HTTP 500. This entry is a crawl failure, not evidence that the page has no features.

## 14. Customer (Markdown)

Source: [https://docs.frappe.io/helpdesk/customer.md](https://docs.frappe.io/helpdesk/customer.md)

Fetch result: HTTP 200. Markdown alternative of the Customer page; the same features are repeated here.

- Create customer organizations and optionally create/invite their primary contact at the same time.
- Display organization logo, name, domain, country and the primary contact's email and phone.
- Edit logo, name, customer type, country and domain, with an unsaved-changes indicator.
- Delete customers after confirmation; optionally delete linked tickets or retain them without the customer reference.
- Show desktop analytics for average feedback/review count, breached SLAs, first-response time and resolution time.
- Search organization tickets by ID or subject and filter by status, priority and contact.
- Display ticket details and open a ticket in a new tab.
- Invite existing or new contacts by email as HD Customer members or HD Customer Manager managers.
- Link existing contacts instead of duplicating them; create and invite new contacts as users.
- Inspect and revoke pending invitations.
- Choose a primary contact, who is always a manager, and support multiple managers per organization.
- Promote contacts to manager or remove manager access; managers see all organization tickets while members see their own.
- Remove organization membership without deleting the contact or other memberships.
- Allow a contact to belong to multiple organizations; require customer selection for multi-organization portal ticket creation.
- Expose organization management through the customer portal.

## 15. Customers & Contacts

Source: [https://docs.frappe.io/helpdesk/customers-contacts](https://docs.frappe.io/helpdesk/customers-contacts)

Fetch result: HTTP 200.

- Create individual contacts with optional organization membership and portal invitations.
- Create customer organizations with optional automatic primary-contact creation and invitation.
- Manage contact memberships, primary contacts, invitations and customer-manager roles from each Customer page.
- Give ordinary members access to their own tickets and managers access to all tickets of their organizations.
- Support multiple organizations per contact and organization management from the customer portal.
- Enforce explicit HD Customer and HD Customer Manager roles for portal access, documented as a v1.28.0 permissions change.
- Migrate existing ticket-raising non-agent users to HD Customer access and move organization memberships onto Customer records.
- Provide a manager-only upgrade notice with a one-time option to promote every existing contact to customer manager; either confirmation permanently dismisses the notice.
- Default new self-signup users to HD Customer on new sites while preserving existing custom default-role settings during upgrades.
- Show the portal Customer field for contacts in multiple organizations; distinguish agent-template behavior.
- Document removal of automatic domain-based contact linking; it is not a current feature.

## 16. Email Preferences

Source: [https://docs.frappe.io/helpdesk/customization/email-preferences](https://docs.frappe.io/helpdesk/customization/email-preferences)

Fetch result: HTTP 200.

- Configure a personal signature in profile Email & Signature settings.
- Use rich text, links and images in signatures; save or clear them independently for each agent.
- Automatically insert the signature into outgoing ticket replies.
- Choose among configured outgoing sender addresses with the reply editor's From dropdown.
- Remember the selected sender address for the current session.

## 17. Ticket Field Visibility

Source: [https://docs.frappe.io/helpdesk/customization/perm-levels-in-helpdesk](https://docs.frappe.io/helpdesk/customization/perm-levels-in-helpdesk)

Fetch result: HTTP 200.

- Enforce field-level read/write permissions separately from ticket-form visibility.
- Use default permission levels 0 for basic fields, 7 for customer-readable operational/SLA fields and 8 for agent-only internal fields.
- Reserve levels 1–6 for site-specific permission schemes.
- Change field permission levels through Customize Form; level 8 prevents customer API exposure.
- Set template rows to Visible to Everyone or Agents to control customer form and ticket-page presentation.
- Warn when a UI-hidden field remains readable through the API.
- Control customer field changes after ticket creation with per-row Editable after creation settings.
- Require customer-readable fields and Everyone visibility for post-creation editing; keep server-owned fields locked.
- Enforce the same customer edit restrictions through the portal, form scripts and API.
- Limit new-ticket customer scripts to fields exposed by the Default template; discard other submitted values.
- Scope scripts to new-ticket, customer or agent forms and execute them with the current user's permissions.
- Allow customers to reply, close, provide feedback/comment and edit explicitly permitted fields; reserve resolution for agents.
- Keep existing ticket descriptions immutable, including for agents.
- Configure custom roles explicitly for level 7/8 read/write access; custom agent-role users also need an HD Agent record.
- Migrate old Hide from customer settings to Visible to while preserving ticket values; existing template rows retain post-creation edit permission until administrators disable it.
- Reject unauthorized changes with explanatory errors rather than silently changing fields.

## 18. Email Communication

Source: [https://docs.frappe.io/helpdesk/email-communication](https://docs.frappe.io/helpdesk/email-communication)

Fetch result: HTTP 200.

- Compose and send customer email from a ticket and retain correspondence in its conversation.
- Set subject and recipients, including CC/BCC, and format message bodies or attach files.
- Insert predefined canned responses into replies.
- Synchronize multiple incoming and outgoing email accounts and select default incoming/outgoing accounts.
- On version 16, let Agent Managers configure accounts in the portal with Gmail, Outlook, Frappe Mail, Yahoo, Yandex, SendGrid, SparkPost or custom providers.
- Prefill server details for Gmail, Outlook, Yahoo and Yandex; offer one-click Gmail/Outlook sign-in on Frappe Cloud.
- Enable sending and receiving independently for each mailbox.
- On version 15, configure accounts through Desk, with email-domain configuration where required.
- Support app passwords, alternate mailbox login IDs, deferred password entry and optional ASCII password encoding.

## 19. Email Notifications

Source: [https://docs.frappe.io/helpdesk/email-notifications](https://docs.frappe.io/helpdesk/email-notifications)

Fetch result: HTTP 200.

- Customize four notification types from Email Notifications settings.
- Request feedback when an email-origin ticket is resolved or closed; suppress duplicate requests when feedback already exists.
- Send acknowledgements after email-created tickets.
- Notify assigned agents when a contact replies.
- Notify reply recipients when an agent responds.
- Render notification content with Jinja and ticket fields; feedback templates also receive a feedback URL, while reply templates receive message text and ticket URLs.
- Use custom reply-message templates for portal-origin tickets, as specified by the page.

## 20. Exotel

Source: [https://docs.frappe.io/helpdesk/exotel](https://docs.frappe.io/helpdesk/exotel)

Fetch result: HTTP 200.

- Connect Exotel telephony using account, API, verification-token and phone-number configuration.
- Optionally record calls.
- Enable or disable incoming calling through Exotel call-flow configuration.
- Route incoming calls to agent groups in configured order or according to Exotel distribution settings.
- Handle call-start, completion and unanswered events through the configured callback flow.
- Initiate calls directly from the ticket page using the contact's country-coded mobile number.
- Show caller name, number, status and elapsed duration in a call popup.
- Minimize or close the popup while continuing to navigate Helpdesk; keep minimized calls accessible in the navbar.
- Document prerequisites: an active Exotel subscription and completed KYC for calling.

## 21. Custom time for pulling emails

Source: [https://docs.frappe.io/helpdesk/faq](https://docs.frappe.io/helpdesk/faq)

Fetch result: HTTP 200.

- Poll incoming mail automatically every ten minutes by default.
- Customize per-account polling through a scheduled Server Script.
- Use the All scheduler event for four-minute polling or CRON expressions for configurable intervals such as two, five or fifteen minutes.

## 22. Setting up Outlook for Frappe Helpdesk

Source: [https://docs.frappe.io/helpdesk/faq/setting-up-outlook-for-frappe](https://docs.frappe.io/helpdesk/faq/setting-up-outlook-for-frappe)

Fetch result: HTTP 200.

- Connect Microsoft 365/Outlook mailboxes through OAuth without storing a mailbox password.
- Configure Microsoft Entra app registration, delegated permissions, admin consent, client credentials and a redirect URI.
- Discover authorization/token/revocation endpoints from OpenID configuration through a Frappe Connected App.
- Request Outlook default and offline-access scopes and authorize the mailbox user.
- Configure incoming IMAP over SSL and outgoing SMTP over TLS.
- Choose default incoming and outgoing roles for the connected mailbox.
- Support service-principal authentication for shared mailboxes without delegating full mailbox access to each Frappe user.
- Document diagnostics for disabled SMTP AUTH, missing admin consent and authorization of the wrong user.
- Some delegated-permission details are presented in screenshots; the text does not enumerate them.

## 23. Field Dependency

Source: [https://docs.frappe.io/helpdesk/field-dependency](https://docs.frappe.io/helpdesk/field-dependency)

Fetch result: HTTP 200.

- Create parent/child dependencies for Select and Link fields during ticket creation.
- Add custom fields through Customize Form and expose them through the Default ticket template.
- Configure dependencies in portal settings or through HD Form Scripts.
- Map each parent value to permitted child values; prevent child editing when no permitted values exist.
- Show child fields conditionally for any or selected parent values.
- Make child fields required conditionally for any or selected parent values.
- Clear visibility/requirement selections back to Any.
- Use new-form onChange handlers and applyFilters to dynamically filter field options; null resets the default options.
- Use display_depends_on and mandatory_depends_on expressions for additional form customization.
- The dependency UI omits already-used child fields when creating another dependency.

## 24. Group By

Source: [https://docs.frappe.io/helpdesk/group-by](https://docs.frappe.io/helpdesk/group-by)

Fetch result: HTTP 200.

- Summarize tickets by one or more fields, including team, status, priority, type and customer.
- Add Count, Sum, Average, Minimum and Maximum aggregates.
- Optionally display a grand-total row computed across matching tickets, including correctly weighted averages.
- Sort summary rows by aggregate columns and group empty values as Not Set.
- Apply existing ticket filters to summaries.
- Export summaries to Excel or CSV.
- Save grouping alongside a view's filters and return to the normal list by clearing grouping.

## 25. Outside Working Hours Banner

Source: [https://docs.frappe.io/helpdesk/helpdesk/customization/outside-working-hours-banner](https://docs.frappe.io/helpdesk/helpdesk/customization/outside-working-hours-banner)

Fetch result: HTTP 200.

- Enable an outside-working-hours notice for customer ticket views.
- Customize its message with ticket fields, next-working-day/date and expected-response variables.
- Determine banner visibility from the ticket's SLA work schedule and holiday list.
- Show the notice outside working hours and hide it during working hours.
- Stop showing the banner after an agent replies to that ticket.

## 26. Comment Reactions

Source: [https://docs.frappe.io/helpdesk/helpdesk/other-features/comment-reactions](https://docs.frappe.io/helpdesk/helpdesk/other-features/comment-reactions)

Fetch result: HTTP 200.

- Enable emoji reactions to ticket comments through General settings.
- Choose a reaction from the emoji picker beneath a comment.
- Notify comment authors about reactions.
- Open the reacted-to comment directly from its notification.

## 27. Installation

Source: [https://docs.frappe.io/helpdesk/installation](https://docs.frappe.io/helpdesk/installation)

Fetch result: HTTP 200.

- One-click managed installation on Frappe Cloud.
- Marketplace installation on an existing Frappe Cloud site.
- Self-hosted production deployment through the easy-install script, with project, email, image, version and site configuration.
- Development installation guidance through the source repository.
- Installation alongside an existing self-hosted ERPNext site through Bench.

## 28. ERPNext

Source: [https://docs.frappe.io/helpdesk/integration/erpnext](https://docs.frappe.io/helpdesk/integration/erpnext)

Fetch result: HTTP 200.

- Enable ERPNext customer synchronization from Helpdesk integration settings; ERPNext must share the Frappe bench.
- Start a bulk synchronization through Sync Now in Helpdesk or ERPNext HD Settings.
- Merge customer sets in both directions and link same-name existing records without creating duplicates.
- Automatically mirror newly created customers between the systems after synchronization.
- Synchronize user permissions and document sharing.
- Disable synchronization without deleting existing records, and resume it by re-enabling the integration.
- Require write permission on both Customer and HD Customer for synchronization.

## 29. Installation

Source: [https://docs.frappe.io/helpdesk/introduction](https://docs.frappe.io/helpdesk/introduction)

Fetch result: HTTP 200. Redirected to [https://docs.frappe.io/helpdesk/installation](https://docs.frappe.io/helpdesk/installation).

- One-click managed installation on Frappe Cloud.
- Marketplace installation on an existing Frappe Cloud site.
- Self-hosted production deployment through the easy-install script, with project, email, image, version and site configuration.
- Development installation guidance through the source repository.
- Installation alongside an existing self-hosted ERPNext site through Bench.

## 30. Inviting agents

Source: [https://docs.frappe.io/helpdesk/inviting-agents](https://docs.frappe.io/helpdesk/inviting-agents)

Fetch result: HTTP 200.

- Invite new or existing uninvited users from settings using comma-separated email addresses.
- Select an invitation role; managers are offered Agent or Manager.
- Send acceptance links by email and expire invitations after three days.
- Notify senders of expiration and invitees of cancellation.
- Cancel pending invitations from the UI.
- Let accepted invitees set or update passwords when a new Framework user was created.
- Disable password-setup redirection by disabling username/password login in System Settings.
- Availability caveat: this page labels the feature develop-branch-only; other setup documentation describes agent invitations without that qualifier.

## 31. Knowledge Base

Source: [https://docs.frappe.io/helpdesk/knowledge-base](https://docs.frappe.io/helpdesk/knowledge-base)

Fetch result: HTTP 200.

- Author support articles in the agent portal and suggest them through portal search and ticket creation.
- Organize articles into categories and one-level subcategories; select category icons and edit names/parents.
- Keep a protected General category and create an initial draft when adding a category.
- Move subcategories, convert between category/subcategory, and merge categories with their articles and children.
- Write rich article content with headings, lists, tables, links, images and video; derive excerpts and page navigation.
- Create drafts, publish, unpublish, edit/discard edits, duplicate, archive and restore articles.
- Control readership with Public, Customers and Private visibility, including bulk and category-wide changes.
- Preserve or tighten access when moving/merging content; never broaden access automatically.
- Copy article/category portal links and navigate category breadcrumbs.
- Move, delete or weight articles individually or in bulk.
- Pin up to five published non-private articles; automatically unpin articles that become ineligible.
- Order articles by nonnegative weight, then recency; keep search and pin ordering independent.
- Track reader views and helpfulness votes; deduplicate views per reader/article/hour.
- Archive linked articles to preserve ticket references; restore as drafts into a selected category.
- Offer category-deletion choices to move, delete or archive linked content; protect last-content invariants.
- Filter article lists including descendant categories; require RediSearch for portal article search and suggestions.

## 32. Customizing Knowledge Base

Source: [https://docs.frappe.io/helpdesk/knowledge-base-settings](https://docs.frappe.io/helpdesk/knowledge-base-settings)

Fetch result: HTTP 200.

- Manage shared knowledge-base settings from either portal, with Home page, Header, Footer and Advanced tabs.
- Enable public reading and optional guest helpfulness voting; rate-limit vote changes and identify guest voters by cookie.
- Customize home title/subtitle and select pattern/color banners or uploaded public images.
- Pin, search, reorder and unpin top-level categories; expose remaining content through All categories.
- Pin up to five eligible articles and control Featured/Popular/Latest presentation according to reader access.
- Adapt home layout to category count and available subcategories.
- Show or hide the authenticated-user Raise a ticket header button.
- Add labelled header links with configurable tab behavior and recognized social-service icons.
- Enable a branded footer with multiline tagline, copyright and up to four uniquely titled link columns.
- Add, edit, delete and drag links within/between footer columns; reorder or delete columns.
- Add/reorder footer social links with configurable tab behavior and responsive presentation.
- Preview unsaved presentation changes, save explicitly, and confirm discarding changes.
- Propagate saved settings to open portal pages without reloading.
- Extend all knowledge-base headers with scripted buttons/links, including public-reader execution and failure messages.

## 33. Creating a ticket

Source: [https://docs.frappe.io/helpdesk/lesson-1-your-first-ticket](https://docs.frappe.io/helpdesk/lesson-1-your-first-ticket)

Fetch result: HTTP 200.

- Create tickets from incoming email, the customer portal or the agent portal.
- Convert incoming mailbox messages to tickets through periodic email polling, documented as every ten minutes.
- Switch from the agent portal to the customer portal and create a request there.
- Use a rich ticket-description editor with headings, lists and attachments.
- Submit with Cmd/Ctrl + Enter and navigate directly to the created ticket.
- Email agents when tickets are assigned or customers reply.

## 34. Understanding the ticket view

Source: [https://docs.frappe.io/helpdesk/lesson-2understanding-ticket-view](https://docs.frappe.io/helpdesk/lesson-2understanding-ticket-view)

Fetch result: HTTP 200.

- Show request origin, requester details, SLA due times, elapsed response/resolution times and delay details.
- Expand/collapse Overview, custom-field More Details, Recent Tickets and Similar Tickets sections.
- Edit assignee, priority, type, organization, team and tags; show consistent priority icons.
- Expose team and assignee pickers beneath the title on phones.
- Inspect analytics for creation/first-response/resolution milestones and SLA outcomes.
- Summarize customer/agent messages, private comments, participating agents, average response gaps and total SLA hold time.
- Calculate analytics times using SLA working hours.
- Assign tickets to agents directly from the ticket view.
- Compose replies with prefilled recipients, email autocomplete, CC/BCC, rich formatting, videos, images, attachments and canned responses.
- Reply to an individual email with its context included in the editor.
- Add private comments with agent mentions and mention emails; react to comments.
- Track Open, Replied, Resolved and Closed lifecycle states and corresponding SLA evaluation.
- Pause resolution timing while waiting after an agent reply; reopen on customer response to eligible tickets.
- Let customers close tickets and optionally require feedback; agents can also close tickets.
- Prevent customer replies after closure while permitting agents to reopen or continue internal work.

## 35. Agents & Teams

Source: [https://docs.frappe.io/helpdesk/lesson-3-agents-teams](https://docs.frappe.io/helpdesk/lesson-3-agents-teams)

Fetch result: HTTP 200.

- Provide Admin, Agent Manager and Agent roles with different configuration, ticket, view and dashboard permissions.
- Let managers delete tickets, manage public views and inspect team performance; let agents manage private views and their own dashboard.
- Allow agents and managers to work tickets and maintain knowledge articles.
- Place agents in one or more teams and assign work manually or automatically.
- Create a team assignment rule automatically and redistribute new team-assigned work among its members.
- Apply team membership changes to assignment eligibility immediately.
- Provide two initial teams and reassign agents when tickets move between teams.
- Customize priority-based team/agent assignment through Server Scripts.

## 36. Knowledge Base

Source: [https://docs.frappe.io/helpdesk/lesson-4-knowledge-base](https://docs.frappe.io/helpdesk/lesson-4-knowledge-base)

Fetch result: HTTP 200.

- Create reusable help articles grouped into categories.
- Write drafts with heading-based page navigation, then publish to customers.
- Find published articles through portal Latest, Featured and search experiences.
- Suggest articles while customers search or prepare a new ticket.
- Choose article audiences and configure pinned categories, banners and navigation through linked knowledge-base settings.

## 37. Notification

Source: [https://docs.frappe.io/helpdesk/notification](https://docs.frappe.io/helpdesk/notification)

Fetch result: HTTP 200.

- Collect mention, assignment, comment-reaction and reopened-ticket alerts in a sidebar notifications panel.
- Open an alert's related comment or activity and mark that alert read.
- Mark every notification read at once.
- Toggle between all and unread notifications.
- Filter by mentions, assignments, reactions or reopened tickets.
- Mark all notifications for a ticket read when that ticket is opened.

## 38. Agent Availability Status

Source: [https://docs.frappe.io/helpdesk/other-features/agent-availability](https://docs.frappe.io/helpdesk/other-features/agent-availability)

Fetch result: HTTP 200.

- Show live agent availability with colored presence dots across the portal.
- Let agents change status from profile settings or the command palette.
- Record availability and the time it changed.
- Automatically reset Away/Unavailable after 30 minutes, one hour, four hours, today or this week, or retain it indefinitely.
- Display reset countdowns and allow immediate manual reset to the default status.
- Create custom named statuses with enabled flags, display order, category and color.
- Route automatic assignments first to Active agents, then Away, then Unavailable as a last resort.
- Apply availability filtering to round-robin, load-balancing and weighted-distribution rules; leave field-based assignment unchanged.
- Allow manual assignment to any status while warning about Away or Unavailable agents.
- Show status descriptions and elapsed-status tooltips in assignment pickers.
- Require unique status names, valid categories and at least one enabled Active-category status.

## 39. Agent Home Page

Source: [https://docs.frappe.io/helpdesk/other-features/agent-home-page](https://docs.frappe.io/helpdesk/other-features/agent-home-page)

Fetch result: HTTP 200.

- Customize the home dashboard by dragging, resizing, reordering, adding and removing widgets.
- Save layouts per user, cancel edits or reset to defaults.
- Show current backend metrics with period filters, trends, percentage changes and links to relevant tickets.
- Track assigned-ticket totals with a volume chart.
- Track average first-response and resolution times with separate trend cards.
- Compare both time metrics in a bar chart over three months, six months or one year.
- List pending work in SLA Alerts, Pending and Recent-assignment tabs, with ticket details and overdue emphasis.
- Show recent ticket activity from the past three days, including views, replies, comments, assignments and field changes.
- Summarize feedback ratings, review counts and rating distributions; browse individual reviews in a carousel.
- Filter feedback by period and sort positive or negative reviews first.
- Give Agent Managers Top Tags and Tag Trend dashboard charts respecting date, team and agent filters.
- Automatically tag a person's initial ticket as First Ticket to identify new customers.

## 40. Bulk Reply

Source: [https://docs.frappe.io/helpdesk/other-features/bulk-reply](https://docs.frappe.io/helpdesk/other-features/bulk-reply)

Fetch result: HTTP 200.

- Send one composed message as separate private replies to one or many selected ticket requesters.
- Record the response in each ticket and show the successful ticket count.
- Send through the button or Cmd/Ctrl + Enter.
- Automatically insert the agent's personal signature and position the cursor above it.
- Upload multiple attachments, remove them before sending and include/save them on every selected ticket.
- Disable sending until uploads finish.
- Preserve unsent text and attachments when the window closes; clear them on Send or Discard.
- Keep recipients isolated so customers do not see other bulk-reply recipients.

## 41. PWA Installation

Source: [https://docs.frappe.io/helpdesk/pwa-installation](https://docs.frappe.io/helpdesk/pwa-installation)

Fetch result: HTTP 200.

- Install the Helpdesk web app to a mobile home screen through Safari's share menu.
- Install through Chrome's share/Add to Home Screen flow, with platform-dependent control placement.
- Sign in after adding the home-screen app.

## 42. Saved Replies

Source: [https://docs.frappe.io/helpdesk/saved-replies](https://docs.frappe.io/helpdesk/saved-replies)

Fetch result: HTTP 200.

- Create, edit and insert reusable reply templates; customize inserted text before sending.
- Render Jinja placeholders from all ticket fields, including custom fields, and documented user profile fields.
- Scope templates globally, to one or more teams, or personally; retain full manager access.
- Optionally disable global templates when team-based ticket restrictions are enabled.
- Attach post-send actions that set status, priority, team or type.
- Assign a specific agent or the sender, add/remove tags, and add rich internal comments through reply actions.
- Create missing tags automatically when adding them.
- Validate action lists against duplicate action/value pairs, conflicting tag changes and multiple assignment actions.
- Review staged actions in the reply editor; edit values/comments, remove individual actions or clear the list before sending.
- Execute actions after the email is sent using the sender's permissions.
- Drop deleted targets when inserting a template; skip newly invalid targets with notifications when applying actions.
- Offer Retry on batch-action failure without resending or affecting the already-sent email.
- Use templates for common answers, troubleshooting, acknowledgements, follow-ups, general information and escalations; the page also describes bulk-use scenarios.

## 43. Service Level Agreement

Source: [https://docs.frappe.io/helpdesk/service-level-agreement](https://docs.frappe.io/helpdesk/service-level-agreement)

Fetch result: HTTP 200.

- Create enabled SLA policies with default priority and optional validity dates.
- Define first-response and resolution targets independently for each covered priority.
- Choose fulfilled and paused statuses; suspend resolution timing while waiting for a customer response.
- Define daily business hours and one within-hours break per day; copy a break across workdays.
- Exclude holidays and generate recurring holidays over a date range.
- Create/edit holidays through a calendar or list view.
- Match policies through nested ticket-field conditions and require the priority to be covered.
- Try lower positive ranks first, zero/unranked policies last, and oldest policies first for rank ties.
- Use an optional default SLA as the final fallback, still requiring priority coverage.
- Allow tickets without matching policies to have no SLA or response/resolution targets.
- Reevaluate policy applicability when ticket data or policy availability changes; clear inapplicable targets while retaining an existing breach.
- Recalculate later targets from the original SLA attachment time rather than restarting the clock.
- Calculate deadlines using work schedules, holidays, breaks and accumulated hold time.

## 44. Setting Up

Source: [https://docs.frappe.io/helpdesk/setting-up](https://docs.frappe.io/helpdesk/setting-up)

Fetch result: HTTP 200.

- Initialize a new site through a setup wizard collecting country, name, email and password.
- Create the initial administrator account from the supplied credentials.
- Open the ticket list after setup and provide a pre-created sample ticket.

## 45. Settings

Source: [https://docs.frappe.io/helpdesk/settings](https://docs.frappe.io/helpdesk/settings)

Fetch result: HTTP 200.

- Manage email accounts, providers, credentials and independent incoming/outgoing behavior.
- Choose a single default incoming account and a single default outgoing account.
- Create tickets from received mail and send ticket replies through configured accounts.
- Pull email manually or through the default ten-minute schedule; pending-password accounts do not auto-poll.
- Customize the Helpdesk logo and favicon.
- Restrict ticket visibility to team members, optionally exposing tickets without a team to everyone.
- Optionally restrict assignee selection to the ticket's selected team.
- Configure the customer landing page through Portal Settings.
- Set a default ticket type and require ticket types during agent creation/updates.
- Allow ticket creation without specific ticket permissions when configured.
- Require customer-portal feedback before closing a ticket.
- Automatically change status to Replied after an agent response.
- Automatically close tickets after a configured number of days in a selected status.
- Request feedback on email tickets at a selected Resolved/Closed transition and keep it in the email thread.
- Collect email feedback through a ticket-specific keyed web form and associate it with the ticket; customers cannot later edit submitted feedback.
- Rebuild the search index and customize field ranking weights for name, subject, description and headings.
- Toggle dark mode from the account menu.
- Customize ticket naming expressions, prefixes and digit counts.
- Source caveat: the paragraph under Default Priority describes team visibility rather than priority behavior, so it does not establish an additional priority feature. The page also uses older settings-role descriptions than the version-16 email guide.

## 46. Team

Source: [https://docs.frappe.io/helpdesk/team](https://docs.frappe.io/helpdesk/team)

Fetch result: HTTP 200.

- Group support agents into teams with defined roles and access responsibilities.
- Assign tickets to teams manually or automatically according to issue type, urgency or customer.
- Collaborate through ticket notes, updates and shared solutions.
- Track team response times, resolution times and customer satisfaction.
- Distribute workloads among team members.
- Organize specialized, regional, tiered or urgent-response support teams; the page presents these as organizational use cases.

## 47. Ticket

Source: [https://docs.frappe.io/helpdesk/ticket](https://docs.frappe.io/helpdesk/ticket)

Fetch result: HTTP 200.

- Create tracked support records from the portal or email.
- Initialize ticket status, priority and type and apply an SLA when a policy matches.
- Display issue descriptions, customer details and response/resolution expectations; omit targets when no SLA matches.
- Update classification and priority during investigation and reevaluate the applicable SLA.
- Reply through email and mark issues resolved.
- Let satisfied customers close tickets with feedback, or reopen eligible tickets by replying.
- Reassign work to other agents or escalate to another team with an eligible agent selected.
- Keep findings in internal comments for later collaborators.

## 48. Ticket Priority

Source: [https://docs.frappe.io/helpdesk/ticket-priority](https://docs.frappe.io/helpdesk/ticket-priority)

Fetch result: HTTP 200.

- Classify urgency with built-in Urgent, High, Medium and Low priorities.
- Create named custom priorities with severity level and optional description.
- Use severity levels to rank priorities and select ticket-list icons.
- Disable priorities to remove them from new selection.
- Set SLA targets per priority and recalculate targets after priority changes.
- Allow usable priorities without SLA coverage; leave their tickets without targets.
- Drive custom workflows, escalation and automation through priority-based scripts.

## 49. Ticket Routing

Source: [https://docs.frappe.io/helpdesk/ticket-routing](https://docs.frappe.io/helpdesk/ticket-routing)

Fetch result: HTTP 200.

- Route tickets through server-side Python Server Scripts without deploying a custom app.
- Choose teams according to ticket type.
- Choose teams according to the receiving email account.
- Choose teams according to custom-field values.
- Use the agent_group field for team routing and define fallback teams.

## 50. Ticket Status

Source: [https://docs.frappe.io/helpdesk/ticket-status](https://docs.frappe.io/helpdesk/ticket-status)

Fetch result: HTTP 200.

- Create and maintain enabled ticket lifecycle statuses with unique agent-facing labels.
- Configure status display order and color.
- Optionally show customers a different required label.
- Assign Open, Paused or Resolved categories to control whether SLA timers run, pause or stop.
- Set global initial/reopened statuses and override them per SLA, with SLA configuration taking precedence.
- Restrict status creation, changes and deletion to System Managers or Agent Managers.
- Preserve the built-in Closed status: allow only color/order changes and prevent deletion.
- Require at least one enabled status in every category.

## 51. Ticket Type

Source: [https://docs.frappe.io/helpdesk/ticket-type](https://docs.frappe.io/helpdesk/ticket-type)

Fetch result: HTTP 200.

- Categorize tickets with built-in Bug, Incident, Question and protected Unspecified types.
- Add custom ticket types through HD Ticket Type in Desk.
- Filter and organize tickets by type.
- Apply type-dependent workflows, assignment rules and Server Scripts.
- Select different SLA policies using ticket-type conditions.

## 52. Tickets not being created?

Source: [https://docs.frappe.io/helpdesk/tickets-not-being-created](https://docs.frappe.io/helpdesk/tickets-not-being-created)

Fetch result: HTTP 200.

- Map an incoming account's INBOX IMAP folder to HD Ticket so fetched messages become tickets.
- Run Pull Emails manually after saving mailbox configuration.
- This page documents troubleshooting/configuration rather than a separate product module.

## 53. Twilio

Source: [https://docs.frappe.io/helpdesk/twilio](https://docs.frappe.io/helpdesk/twilio)

Fetch result: HTTP 200.

- Connect Twilio telephony through Account SID, Auth Token and a Twilio number.
- Optionally enable call recording.
- Configure inbound call handling and outbound voice through Twilio callback/TwiML settings.
- Enable or disable inbound calling by adding/removing the incoming handler.
- Start calls from the ticket page.
- Show caller identity, phone number, call status and duration in a popup.
- Mute calls and accept, reject or cancel calls from popup controls.
- Minimize the call window and continue navigating with the call accessible in the navbar.
- The opening description mentions Twilio's wider platform capabilities; this page demonstrates calling, not separate Helpdesk video, messaging or authentication features.

## 54. Understanding the customer portal

Source: [https://docs.frappe.io/helpdesk/understanding-the-customer-portal](https://docs.frappe.io/helpdesk/understanding-the-customer-portal)

Fetch result: HTTP 200.

- Provide a customer portal for help articles, ticket creation and ticket follow-up, with role-based access.
- Browse pinned categories and Featured, Popular or Latest article lists; adapt home presentation to category/subcategory count.
- Provide ticket actions instead of article discovery when no readable article exists.
- Search articles from three characters with highlighted excerpts, keyboard navigation and up to six suggestions.
- Remember three recently opened articles in the browser and allow removing them.
- Start a ticket from an unsuccessful search with the search text carried into its subject; require login for guests.
- Browse/search all categories and nested article navigation; show article summaries, authors and update information.
- Read article author/date/time metadata, heading navigation and up to five related articles.
- Vote helpful/unhelpful, retract a vote and raise a ticket from an article; guest feedback depends on settings.
- Copy article links or Markdown, view Markdown, and open eligible public articles in ChatGPT or Claude.
- List own tickets and organization tickets permitted by customer-manager roles.
- Customize ticket columns, filters and sorting, switch organizations and distinguish unread tickets through bold subjects.
- Show SLA remaining time, fulfilled/failed outcomes and paused resolution states.
- Create, rename and delete private saved views; include the selected view in the list URL.
- Export selected or all listed tickets to Excel/CSV using visible columns.
- Create tickets with required descriptions, subjects up to 140 characters and configured custom fields.
- Attach files by drag/drop, paste or browsing; show upload progress/cancellation and prevent creation until uploads complete.
- Suggest up to three articles while entering a ticket subject and offer previews.
- Select an organization for multi-organization ticket creation according to customer auto-setting configuration.
- Reply with attachments and retain unsent replies across ticket navigation until page reload.
- Display request, assignment, first response, resolution and closure milestones, including lateness, SLA failures, holds and skipped steps.
- Suggest related help beside the ticket timeline.
- Show SLA-driven after-hours messages and allow dismissal for the day.
- Close tickets with confirmation or required feedback; prohibit subsequent customer replies and rating changes.
- Switch between timeline and chat conversation layouts with browser-persisted preference.
- Show chat sender identities, timestamps, date separators, ticket events, inline images, file chips and older-message loading.
- Edit profile name/photo, language, time zone, theme and conversation layout; change password subject to strength requirements.
- Expose organization settings for linked contacts; profile Settings are unavailable on phones.
- Run customer/new-ticket form scripts within the documented form scopes; article search requires RediSearch.

## 55. Installation

Source: [https://docs.frappe.io/helpdesk/url](https://docs.frappe.io/helpdesk/url)

Fetch result: HTTP 200. Redirected to [https://docs.frappe.io/helpdesk/installation](https://docs.frappe.io/helpdesk/installation).

- One-click managed installation on Frappe Cloud.
- Marketplace installation on an existing Frappe Cloud site.
- Self-hosted production deployment through the easy-install script, with project, email, image, version and site configuration.
- Development installation guidance through the source repository.
- Installation alongside an existing self-hosted ERPNext site through Bench.

## 56. Setup Guide

Source: [https://docs.frappe.io/helpdesk/your-first-steps-with-frappe-helpdesk](https://docs.frappe.io/helpdesk/your-first-steps-with-frappe-helpdesk)

Fetch result: HTTP 200.

- Provide first-login Cloud onboarding for password, company identity, logo, support mailbox and agent invitations; allow later completion of optional steps.
- Track setup progress with a Getting started checklist.
- Connect Gmail/Outlook through Cloud sign-in, supported app-password flows, Frappe Mail API keys or custom IMAP/SMTP configuration.
- Support Yahoo/Yandex app passwords and send-only SendGrid/SparkPost accounts.
- Validate mailbox login on save, configure multiple addresses/defaults and preserve conversation threading and receiving-address reply identity.
- Document provider limitations: personal Outlook.com receiving only, Google Workspace administrator approval, and self-hosted app-password setup.
- Optionally enable acknowledgement emails and automatic Open/Replied transitions; both are described as off by default.
- Invite Agent, Manager or Admin users and organize them in editable Billing/Product Experts starter teams or custom teams.
- Create team rotation rules automatically and configure additional condition-, schedule- or workload-based assignment rules.
- Provide a Standard SLA with priority-based response/resolution targets and weekday business hours.
- Customize SLA targets, working hours, breaks and holidays.
- Customize brand name, logo and favicon for team/customer experiences.
- Work from a unified ticket conversation with SLA timing, assignees, priority/team controls and internal @mention comments.
- Use saved replies with ticket-update actions, command-palette search, bulk operations and availability-aware assignment.
- Offer knowledge articles and suggestions, customer self-service, team dashboards and telephony/ERPNext/email-signature integrations.
