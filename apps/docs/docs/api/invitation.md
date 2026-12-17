---
id: invitation
sidebar_position: 7
title: Invitation
---

Organization and platform invitations. See [Invitations](../organizations/invitations.md).

10 operations.

| Operation                                       | Who may call                                    |
| ----------------------------------------------- | ----------------------------------------------- |
| `POST /invitation/accept`                       | Signed in                                       |
| `POST /invitation/:invitationID/accept`         | Signed in                                       |
| `POST /invitation/organization/:organizationID` | Organization admin of it, platform admin, agent |
| `GET /invitation/organization/:organizationID`  | Organization admin of it, platform admin, agent |
| `POST /invitation`                              | Platform admin                                  |
| `POST /invitation/decline`                      | Anyone                                          |
| `POST /invitation/:invitationID/decline`        | Signed in                                       |
| `POST /invitation/preview`                      | Anyone                                          |
| `GET /invitation/account`                       | Signed in                                       |
| `POST /invitation/:invitationID/revoke`         | Signed in                                       |

## `POST /invitation/accept`

Accepts an invitation by its emailed token, for the signed-in account it was sent
to. Works for new and existing accounts alike.

- **Who may call it:** Signed in.
- **Body** (JSON): `invitationToken` (required).
- **Success:** 201.

## `POST /invitation/:invitationID/accept`

Accepts an invitation by ID from the in-app Invites tab, where the
client has no emailed token. Only for the signed-in account it was sent to.

- **Who may call it:** Signed in.
- **Path:** `invitationID`.
- **Success:** 201.

## `POST /invitation/organization/:organizationID`

Invites someone into the organization. organization:admin of
it, or a platform admin or agent, which is how staff invite a new organization's first admin.

- **Who may call it:** Organization admin of it, platform admin, agent.
- **Path:** `organizationID`.
- **Body** (JSON): `invitedEmail` (required), `role` (required).
- **Success:** 201.

## `GET /invitation/organization/:organizationID`

The organization's pending invitations. organization:admin of
it, or a platform admin or agent.

- **Who may call it:** Organization admin of it, platform admin, agent.
- **Path:** `organizationID`.
- **Success:** 200.

## `POST /invitation`

Invites someone to a platform role, with no organization. platform:admin only.

- **Who may call it:** Platform admin.
- **Body** (JSON): `invitedEmail` (required), `role` (required).
- **Success:** 201.

## `POST /invitation/decline`

Declines an invitation by its emailed token. No sign-in needed: the invitee may not
have an account, and holding the token is the authorization.

- **Who may call it:** Anyone.
- **Body** (JSON): `invitationToken` (required).
- **Success:** 201.

## `POST /invitation/:invitationID/decline`

Declines an invitation by ID from the in-app Invites tab. Only for
the signed-in account it was sent to.

- **Who may call it:** Signed in.
- **Path:** `invitationID`.
- **Success:** 201.

## `POST /invitation/preview`

The public details of an invitation, shown before the invitee accepts or declines.
No sign-in needed. The token comes in the body, not the URL, so request logs can't record it.

- **Who may call it:** Anyone.
- **Body** (JSON): `invitationToken` (required).
- **Success:** 201.

## `GET /invitation/account`

The signed-in account's own pending invitations, for the in-app Invites tab.

- **Who may call it:** Signed in.
- **Success:** 200.

## `POST /invitation/:invitationID/revoke`

Cancels a pending invitation. A platform admin or agent, or
organization:admin of the invitation's organization; checked inside `InvitationService.revoke`, since it depends
on the invitation's organization rather than a route param.

- **Who may call it:** Signed in.
- **Path:** `invitationID`.
- **Success:** 201.
