---
id: organization
sidebar_position: 6
title: Organization
---

Organizations, their logos and their members. See [Organizations and members](../organizations/organizations.md).

9 operations.

| Operation                                                | Who may call                                    |
| -------------------------------------------------------- | ----------------------------------------------- |
| `PATCH /organization/:organizationID/member/:accountID`  | Organization admin of it, platform admin        |
| `DELETE /organization/:organizationID/member/:accountID` | Organization admin of it, platform admin, agent |
| `POST /organization`                                     | Signed in                                       |
| `GET /organization`                                      | Signed in                                       |
| `DELETE /organization/:organizationID`                   | Organization admin of it, platform admin, agent |
| `GET /organization/:organizationID`                      | All roles, scoped to the organization           |
| `PATCH /organization/:organizationID`                    | Organization admin of it, platform admin, agent |
| `GET /organization/:organizationID/member`               | Organization admin of it, platform admin, agent |
| `POST /organization/:organizationID/logo`                | Organization admin of it, platform admin, agent |

## `PATCH /organization/:organizationID/member/:accountID`

Sets a member's role in this organization, including
an organization admin demoting themselves, but never the last admin. organization:admin of it, or a platform
admin.

- **Who may call it:** Organization admin of it, platform admin.
- **Path:** `organizationID`, `accountID`.
- **Body** (JSON): `role` (required).
- **Success:** 200.

## `DELETE /organization/:organizationID/member/:accountID`

Removes a member, including an organization admin
removing themselves, but never the organization's last admin. organization:admin of it, or a platform admin or
agent.

- **Who may call it:** Organization admin of it, platform admin, agent.
- **Path:** `organizationID`, `accountID`.
- **Success:** 200.

## `POST /organization`

Creates an organization. Any signed-in account; a platform admin or agent doesn't join
it, and anyone else joins it as its organization:admin.

- **Who may call it:** Signed in.
- **Body** (JSON): `name` (required).
- **Success:** 201.

## `GET /organization`

Every active organization for a platform admin or agent; anyone else sees only the ones
they belong to.

- **Who may call it:** Signed in.
- **Success:** 200.

## `DELETE /organization/:organizationID`

Deactivates the organization. organization:admin of it, or a platform
admin or agent.

- **Who may call it:** Organization admin of it, platform admin, agent.
- **Path:** `organizationID`.
- **Success:** 200.

## `GET /organization/:organizationID`

One organization. Any role, but an organization role must belong to it;
platform roles reach every one.

- **Who may call it:** All roles, scoped to the organization.
- **Path:** `organizationID`.
- **Success:** 200.

## `PATCH /organization/:organizationID`

Updates the organization's name. organization:admin of it, or a platform
admin or agent.

- **Who may call it:** Organization admin of it, platform admin, agent.
- **Path:** `organizationID`.
- **Body** (JSON): `name`.
- **Success:** 200.

## `GET /organization/:organizationID/member`

The organization's members and their roles. organization:admin of
it, or a platform admin or agent.

- **Who may call it:** Organization admin of it, platform admin, agent.
- **Path:** `organizationID`.
- **Success:** 200.

## `POST /organization/:organizationID/logo`

Uploads the organization's logo, as the `file` field, replacing any
earlier one. PNG, JPEG or WebP up to 2 MB; the size cap applies while the upload is still arriving, so a larger
file is refused before it's held in memory. organization:admin of it, or a platform admin or agent.

- **Who may call it:** Organization admin of it, platform admin, agent.
- **Path:** `organizationID`.
- **Body** (multipart form): `file` (required).
- **Success:** 201.
