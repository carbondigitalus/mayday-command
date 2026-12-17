---
id: invitations
sidebar_position: 2
title: Invitations
---

An invitation offers a role to an email address, which may not have an account yet. The database row is the record; the emailed token is an encrypted, signed reference to it, and goes only in the email.

## Two kinds

| Kind         | Offers                                        | Created by                                | Route                                           |
| ------------ | --------------------------------------------- | ----------------------------------------- | ----------------------------------------------- |
| Organization | `organization:admin` or `organization:member` | Organization admin, platform admin, agent | `POST /invitation/organization/:organizationID` |
| Platform     | `platform:admin` or `platform:agent`          | Platform admin                            | `POST /invitation`                              |

The body is `invitedEmail` and `role`. The email is stored in lowercase. A role of the wrong kind answers 400: "An organization invitation must offer an organization role." or "A platform invitation must offer a platform role."

## Creating

- An invitation lasts **7 days**. Its status is one of `pending`, `accepted`, `declined`, `expired` or `revoked`.
- Creating one queues the [invitation email](../email/notifications.md). The token goes only in that email, never in the API response.
- Inviting the same email to the same organization (or the same platform scope) again **revokes** the earlier pending invitation first, so sending again works as a resend.
- It is refused with 409 when it would do nothing: the person is already a member ("That person is already a member of this organization."), or, for a platform invitation, the account already has a platform role ("That account already has a role. Change it from the account admin tools instead.").
- A missing organization answers 404, and a deactivated one 403.

## Seeing invitations

| Route                              | Who                                       | Returns                                                 |
| ---------------------------------- | ----------------------------------------- | ------------------------------------------------------- |
| `GET /invitation/account`          | Signed in                                 | Your own pending, unexpired invitations.                |
| `GET /invitation/organization/:id` | Organization admin, platform admin, agent | The organization's pending, unexpired invitations.      |
| `POST /invitation/preview`         | Public, with `invitationToken`            | Inviter's name, role, organization name, invited email. |

A list entry holds the invitation's id, status, role, dates, invited email, organization and the inviter's **name only**: the rest of the inviter's account is never returned.

## Accepting and declining

| Route                                    | Who       | Notes                                                   |
| ---------------------------------------- | --------- | ------------------------------------------------------- |
| `POST /invitation/accept`                | Signed in | Body `invitationToken`.                                 |
| `POST /invitation/:invitationID/accept`  | Signed in | By ID, for the in-app Invites tab.                      |
| `POST /invitation/decline`               | Public    | Body `invitationToken`. The token is the authorization. |
| `POST /invitation/:invitationID/decline` | Signed in | By ID. The account's email must match the invitation.   |

- The accepting account's email must match the invited email, otherwise 403: "This invitation was sent to a different email address."
- **Organization invitation:** the account joins the organization with the offered role. An account already in it keeps its current role.
- **Platform invitation:** the account takes the role only if it has none.
- An invitation that is not pending answers 403, "This invitation is no longer valid." One past its expiry answers 403, "This invitation has expired. Please request a new one." and is marked `expired` on the way. An unknown one answers 404.
- Accepting an invitation to a deactivated organization is refused.

## Revoking

`POST /invitation/:invitationID/revoke` cancels a pending invitation. It is allowed for platform staff and for an admin of the invitation's organization (403, "You do not have permission to revoke this invitation." otherwise). An invitee who wants out uses decline instead.

## In the portal

1. The email's link opens `/invitation/accept?token=…`, which shows who invited you and what the role allows. A link without a token shows "This invitation link is missing its token."
2. **Accept** goes to `/register?invitationToken=…` with the invited email prefilled. Registering, then logging in, accepts the invitation and goes to the dashboard. Already registered? Log in with the same link and the invitation is accepted after login.
3. **Decline** declines the invitation and goes to `/login`.
4. A signed-in account can also accept or decline from **My Account → Invites**, and organization admins manage pending invitations on the organization's **Members** tab.
