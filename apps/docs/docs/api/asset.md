---
id: asset
sidebar_position: 11
title: Asset
---

File downloads. See [Files and downloads](../organizations/files.md).

1 operations.

| Operation             | Who may call |
| --------------------- | ------------ |
| `GET /asset/:assetID` | Signed in    |

## `GET /asset/:assetID`

Redirects to a short-lived signed link for the file, when the signed-in account may see
it; otherwise 404. Works as an `<img>` or download URL. The redirect is marked not to be cached, since the signed
link it points to expires in minutes. The portal, on another origin, embeds this route in `<img>`, so it opts out of
the app-wide `same-origin` resource policy.

- **Who may call it:** Signed in.
- **Path:** `assetID`.
- **Success:** 302, 404.
