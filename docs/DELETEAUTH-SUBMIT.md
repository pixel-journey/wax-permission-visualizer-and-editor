# Submit deleteauth

> **Trust:** `educational-reference`. `lib/deleteauthAction.ts` does not broadcast.

| Rule | Result |
| --- | --- |
| `owner` or `active` | **Refused** |
| Custom permission | Unsigned `eosio::deleteauth` |
| Still linked | Chain will refuse; **unlinkauth** first |
| `executed` | Always **false** |

## Host submit

```ts
import { buildDeleteAuthAction } from "./lib/deleteauthAction";

const built = buildDeleteAuthAction({
  account: "alice",
  permission: "claim",
});
if (!built.ok) throw new Error(built.reason);

const result = await session.transact({ actions: [built.action] });
```

Order of operations for a retiring session key: `unlinkauth` → confirm nothing is linked → `deleteauth`. See [LINKAUTH.md](LINKAUTH.md) and [UPDATEAUTH-SUBMIT.md](UPDATEAUTH-SUBMIT.md).

## What this page will not claim

- That the permission is free of links. This file does not call `get_account`.
- A broadcast from this repository.
