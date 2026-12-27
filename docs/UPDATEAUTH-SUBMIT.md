# Submit updateauth

> **Trust:** `educational-reference`. `lib/updateauthAction.ts` does not broadcast.

`buildUpdateAuthAction` runs [UPDATEAUTH.md](UPDATEAUTH.md) first. A locked owner never becomes an action.

The chain field is `auth`, not a flat threshold:

| Piece | Value |
| --- | --- |
| Contract / name | `eosio` / `updateauth` |
| Signer | `owner` when changing owner. Otherwise the **parent**. |
| `auth.threshold` | At least 1 |
| `auth.keys` | Public keys only |
| `auth.accounts` | `{ permission: { actor, permission }, weight }` |
| `executed` | Always **false** |

## Host submit

```ts
import { buildUpdateAuthAction } from "./lib/updateauthAction";

const built = buildUpdateAuthAction({
  account: "alice",
  permission: "active",
  parent: "owner",
  threshold: 1,
  keys: [{ key: newActivePublicKey, weight: 1 }],
});
if (!built.ok) throw new Error(built.reason);
if (built.warnings.length) console.warn(built.warnings);

const result = await session.transact({ actions: [built.action] });
```

Keep the old owner key until the new key has signed once. Read `get_account` after the transaction is irreversible. Do not paste a private key into `keys`.

## What this page will not claim

- That the parent permission on chain matches this tree. This file does not call `get_account` first.
- That a warning-free action is safe to sign.
- A broadcast from this repository.
