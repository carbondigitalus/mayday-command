---
id: roles
sidebar_position: 1
title: Roles and permissions
---

## The four roles

| Role                  | Kind         | Held on        | Meaning                                                |
| --------------------- | ------------ | -------------- | ------------------------------------------------------ |
| `platform:admin`      | Platform     | The account    | Runs the whole installation, including admin tools.    |
| `platform:agent`      | Platform     | The account    | Support staff who work tickets across organizations.   |
| `organization:admin`  | Organization | The membership | Manages one organization, its members and its tickets. |
| `organization:member` | Organization | The membership | A customer who raises and follows their own tickets.   |

A platform role belongs to the account and is optional. An organization role belongs to the membership, so the same account can be an admin in one organization and a member in another.

A newly registered account has no platform role and no organization. Platform admins and agents are together called **platform staff**.

## How a route is checked

Each route lists the roles allowed to call it. A route that lists none only needs a signed-in account.

1. If the account's platform role is in the list, the call is allowed.
2. Otherwise the account's role in an organization must be in the list. When the route names an organization, that organization's membership is used. Otherwise any membership counts.
3. In a deactivated organization, an organization role only allows read (`GET`) calls: "This organization is deactivated, so it is read only."
4. If nothing matches, the answer is 403, "You do not have the required role for this action."

Some routes are checked further in the service, such as which tickets a customer can see. See [Tickets: who can see and change what](../tickets/permissions.md).

## Who can call what

| Area                     | Route                                                                                                                                                        | Allowed                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| Public                   | Login, register, forgot and reset password, setup, MFA, verification confirm and resend, invitation preview and decline by token                             | Anyone                                          |
| Signed in                | Password change, update account, logout, `POST /organization`, `GET /organization`, `GET /asset/:id`, invitation accept, decline by ID, revoke and list mine | Any signed-in account (the service checks more) |
| Signed in, unverified    | `POST /account`, `POST /account/logout`, `POST /verification/email/request`                                                                                  | Allowed before the email is verified            |
| Own account              | `GET /account`, `POST /account/activate`, `DELETE /account/deactivate`                                                                                       | Platform admin, agent                           |
| Account administration   | `GET /account/admin`, `GET /account/admin/:id`, activate, deactivate, role                                                                                   | Platform admin                                  |
| Departments              | `GET /department`                                                                                                                                            | All roles                                       |
|                          | `GET /department/mine`, `GET /department/:id`                                                                                                                | Platform staff                                  |
|                          | Create, update, add and remove member                                                                                                                        | Platform admin                                  |
| Tags                     | All five routes                                                                                                                                              | Platform admin, agent                           |
| Message queue            | All six routes                                                                                                                                               | Platform admin                                  |
| Platform invitations     | `POST /invitation`                                                                                                                                           | Platform admin                                  |
| Organization invitations | Create and list, for the named organization                                                                                                                  | Organization admin, platform admin, agent       |
| Organizations            | `GET /organization/:id`                                                                                                                                      | All roles, scoped to the organization           |
|                          | Update, delete, logo, list members, remove member                                                                                                            | Organization admin, platform admin, agent       |
|                          | Change a member's role                                                                                                                                       | Organization admin, platform admin              |
| Tickets                  | All ticket routes                                                                                                                                            | All roles, rules enforced in the service        |

## Platform admin rules

- **The last platform admin cannot be changed.** Demoting or removing the only platform admin is refused, and the check locks the admin rows so two requests cannot both succeed.
- **Removing a platform role** releases the account from every department and unassigns it from active tickets, with a history event on each.
