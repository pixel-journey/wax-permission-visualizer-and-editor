# updateauth — the action that can end an account

> **Trust label:** `educational-reference`. `lib/updateauth.ts` builds nothing on chain. `executed` is false.

`owner` can change every permission, including itself. `active` is the daily key. A custom permission should satisfy one contract action through `linkauth`, not the authority actions. The visualizer score does not freeze an account. A bad `updateauth` does.

Official model: [WAX permissions](https://docs.wax.io/build/core-concepts/permissions). Signing, when you leave this lab: [WharfKit](https://wharfkit.com/).

## What this lab will not build

| Shape | Result |
| --- | --- |
| `owner` with parent `active` (or any parent) | Refused. Owner has an empty parent. |
| A permission whose parent is itself | Refused. That is a cycle. |
| `threshold` of 0 | Refused. Threshold is at least 1. |
| A weight of 0, or a wait of 0 seconds | Refused. |
| A key that does not start with `PUB_` or `EOS` | Refused. A private key does not belong in this object. |
| Owner whose keys, accounts, and waits sum to less than the threshold | Refused. A chain that accepts this locks `owner`. Nothing can call `updateauth` again. |
| Any other permission that cannot meet its threshold even after waits | Refused. |
| `deleteauth` of `owner` or `active` | Refused. Those two names stay. |
| `linkauth` of `eosio::updateauth`, `deleteauth`, `linkauth`, `unlinkauth`, or `canceldelay` | Refused. A session key with those can change authority. |
| `linkauth` whose requirement is `owner` or `active` | Refused. `linkauth` is how you narrow a custom permission. Owner and active already cover their children. |

A normal owner still builds, and `executed` is false:

```ts
previewUpdateAuth({
  account: "alice",
  permission: "owner",
  parent: "",
  threshold: 1,
  keys: [{ key: "PUB_K1_EXAMPLE", weight: 1 }],
})
```

## What still builds, with a warning

| Shape | Why it is not a hard refuse |
| --- | --- |
| Owner threshold 2, one key of weight 1, and a wait of 86400 with weight 1 | The account is not dead. A transaction delayed by at least a day can still satisfy owner. `delayed` is true. |
| `alice@active` inside `alice@owner` | The protocol allows it. A stolen active key can then rewrite owner. The warning says so. `bob@active` on `alice@owner` is the social-recovery shape and does not trip this warning. |
| `linkauth` of `eosio.token::transfer` onto `claim` | Builds, and the warning says that session key can send tokens. Prefer linking `claim` on your game contract. The session-key lab owns the presets. |

`active` whose parent is not `owner` also warns. It still builds, because a custom parent is legal and usually a mistake.

## How the three actions fit

| Action | Use it for | Do not |
| --- | --- | --- |
| `updateauth` | Rotate a key, add a second owner key, create `claim` under `active` | Raise owner threshold past the weight you still hold. Put your own `active` on `owner`. Paste a private key into the auth object. |
| `deleteauth` | Remove a custom permission you no longer link | Delete `owner` or `active`. This lab does not check whether actions are still linked. A chain will refuse a permission that is still linked. |
| `linkauth` | Bind `claim` to `yourgame::claim` | Bind `eosio::updateauth` or token `transfer` to a key that lives in a browser. |
| `unlinkauth` | Remove that binding | Leave the custom permission in place and assume the key is harmless. The key can still satisfy the permission if something else links to it. |

Parent names form a tree. `owner` is the root. `active` hangs from `owner`. A game permission hangs from `active`. A parent that does not exist cannot be set. This file checks the name and the self-parent. It does not read `get_account`, so it cannot know whether `claim`'s parent is already on the account.

## Before you sign one for real

1. Satisfy the current owner in a wallet you still control. WharfKit shows the action. This repo does not.
2. Keep a second owner key, or a wait you understand, until the new key has signed once.
3. Do not raise the threshold in the same action that removes a key, unless the remaining weight still meets it without the wait.
4. Read the account back with `get_account` after the transaction is in a block. The permission visualizer can score that graph. The score is not enforcement.
5. Custom permissions and `linkauth` presets stay in [wax-wharfkit-session-keys-and-linked-permissions](https://github.com/pixel-journey/wax-wharfkit-session-keys-and-linked-permissions). Rotation order stays in [wax-safe-key-rotation-assistant](https://github.com/pixel-journey/wax-safe-key-rotation-assistant). Weighted helpers stay in [wax-social-recovery-and-key-backup-tools](https://github.com/pixel-journey/wax-social-recovery-and-key-backup-tools).

## What to re-read

| Page | Why |
| --- | --- |
| [WAX permissions](https://docs.wax.io/build/core-concepts/permissions) | Owner, active, custom, threshold, `linkauth` |
| [WharfKit](https://wharfkit.com/) | The signer. Not eosjs, not a pasted private key. |
| [Antelope accounts and permissions](https://docs.eosnetwork.com/docs/latest/protocol-guides/accounts-and-permissions/) | The protocol names for the same actions |

## What this page will not claim

- That a node was asked to accept any of these actions.
- That every chain rejects an unsatisfiable owner. This lab refuses to build it because the accounts that do get through stay locked.
- That `deleteauth` of `claim` succeeds when actions are still linked. That check needs `get_account`.
- That a warning-free preview is a signature.
