---
id: organizations
sidebar_position: 1
title: Organizations and members
---

An organization is a customer. Accounts belong to it through a **membership**, and each membership carries a role (`organization:admin` or `organization:member`). An account belongs to a given organization at most once, and a role in one organization gives nothing in another. See [Roles and permissions](../accounts/roles.md).

## Creating an organization

`POST /organization` takes a `name`.

- **Platform staff** (admin or agent) create it without joining it, then [invite](./invitations.md) its first admin.
- **Anyone else** becomes the organization's admin on creation.

The API only requires a non-empty name. The portal's create form is stricter: 3 to 60 characters, letters, numbers and spaces only ("Name should not include special characters.").

## Who sees which organizations

`GET /organization` lists active organizations. Platform staff see all of them. Everyone else sees only the ones they belong to, so one customer cannot list another's. `GET /organization/:id` returns one organization with its logo; a missing organization answers 404, "Organization not found."

## Updating and the logo

`PATCH /organization/:id` changes the name. It is open to organization admins of that organization and to platform staff.

`POST /organization/:id/logo` uploads a logo as a multipart `file`.

- PNG, JPEG or WebP, up to 2 MB. The type is sniffed from the file's contents (415 when not allowed, 413 when too large).
- The logo is re-encoded as a PNG scaled to fit inside 800 by 800 pixels, with its shape kept. Re-encoding also drops metadata such as a photo's location.
- A replaced logo is deleted after the new one is linked, so the organization never has none. Failing to delete the old one is logged, not reported.
- The organization is checked before anything is uploaded, so a missing one stores nothing.

## Deactivating

`DELETE /organization/:id` deactivates the organization (a soft delete: `isActive` becomes false). It then stays visible but read only.

- Its people can still read what is there. Organization roles are allowed `GET` calls only: "This organization is deactivated, so it is read only."
- Platform staff can still change things.
- New invitations to it are refused, and so is accepting one. Revoking one is refused for everyone but platform staff.

## Members

| Route                                        | Who                                | What                                             |
| -------------------------------------------- | ---------------------------------- | ------------------------------------------------ |
| `GET /organization/:id/member`               | Organization admin, platform staff | Members ordered by name: id, names, email, role. |
| `PATCH /organization/:id/member/:accountID`  | Organization admin, platform admin | Set a member's `role` to an organization role.   |
| `DELETE /organization/:id/member/:accountID` | Organization admin, platform staff | Remove a member. Their account is kept.          |

An organization must keep at least one admin. Demoting or removing the last one answers 403, "An organization must keep at least one admin." The organization row is locked during the check, so two admins removing each other at once cannot leave it with none. An organization admin may remove themselves, provided another admin remains.

A member that is not in the organization answers 404, "That account is not a member of this organization." Removing a member does not change their account, but tickets they requested are no longer visible to them (see [Tickets](../tickets/permissions.md)).

## In the portal

**Organizations** lists the organizations you can reach as cards with their logo, and **Add Organization** opens the create dialog. An organization's page has four tabs:

| Tab     | Contents                                                                                                                                                            |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Details | The name. Only an organization admin of an active organization can edit it.                                                                                         |
| Logo    | The current logo and an upload form ("New Logo"). The form checks for an image up to 5 MB, while the API accepts only 2 MB.                                         |
| Members | **Invite Member** (email and role, **Send Invite**), the member list with **Make Admin** / **Make Member** and **Remove**, and pending invitations with **Cancel**. |
| Delete  | **Delete Organization**, then a confirmation: "Are you sure you want to delete this organization? This action cannot be undone."                                    |

A deactivated organization shows "This organization is deactivated, so it is read only." with its controls hidden, except for platform staff.
