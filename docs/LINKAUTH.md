# linkauth and unlinkauth

> **Trust:** `educational-reference`. Shapes are unsigned. Session-key install UX stays frozen in the companion lab.

A **custom permission** (e.g. `game`) can only run the actions you **link**. Without `linkauth`, only `owner` / `active` satisfy most actions.

## Locked rules

| Rule | Result |
| --- | --- |
| requirement `owner` or `active` | Refused — those already authorize broadly |
| `eosio::updateauth` / `deleteauth` / `linkauth` / `unlinkauth` / `canceldelay` | **Never** link to a session key |
| `eosio.token::transfer` | Allowed only with **high** severity warning |
| `unlinkauth` | Removes the mapping; custom permission remains until `deleteauth` |

Order of operations for a limited key:

1. `updateauth` — create the custom permission under `active`.
2. `linkauth` — bind each safe contract action to that permission.
3. Use the session key only for linked actions.
4. `unlinkauth` then `deleteauth` when retiring the key.

Full authority design: [UPDATEAUTH.md](UPDATEAUTH.md). Install UX: [wax-wharfkit-session-keys-and-linked-permissions](https://github.com/pixel-journey/wax-wharfkit-session-keys-and-linked-permissions) (scope frozen).

## What this page will not claim

- A live `get_account` of linked actions (probe helpers live elsewhere).
- A new session-key preset.
- A broadcast.
