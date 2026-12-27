# wax-permission-visualizer-and-editor

> **Trust label:** `educational-reference`  
> **Status:** Passes **1–19** (2026-10-30) · updateauth pass 2026-12-16 · linkauth shapes 2026-12-22 · submittable updateauth / deleteauth 2026-12-27

Permission tree visualizer + risk analysis for WAX. `lib/updateauth.ts` refuses an owner with a parent, an owner that cannot meet its threshold, `deleteauth` of owner or active, and `linkauth` of `eosio::updateauth`. `lib/updateauthAction.ts` turns a passing preview into the unsigned `eosio::updateauth` body (`auth` object). `lib/deleteauthAction.ts` builds unsigned `deleteauth` for custom permissions only. `lib/linkauthShape.ts` builds unsigned `linkauth` / `unlinkauth` bodies. None of those actions are broadcast. Courses: [docs/UPDATEAUTH.md](docs/UPDATEAUTH.md) · [docs/UPDATEAUTH-SUBMIT.md](docs/UPDATEAUTH-SUBMIT.md) · [docs/DELETEAUTH-SUBMIT.md](docs/DELETEAUTH-SUBMIT.md) · [docs/LINKAUTH.md](docs/LINKAUTH.md).

```bash
npm install && npm test && npm run build && npm run dev
```

**Pass 19:** Threshold simulator includes **account-auth** (`actor@permission`); audit export embeds severity reasons + linked actions.

Companions: [auditor](https://github.com/pixel-journey/wax-account-permission-auditor) · [session keys](https://github.com/pixel-journey/wax-wharfkit-session-keys-and-linked-permissions) · [key rotation](https://github.com/pixel-journey/wax-safe-key-rotation-assistant) · [social recovery](https://github.com/pixel-journey/wax-social-recovery-and-key-backup-tools) · [eosio.msig](https://github.com/pixel-journey/wax-multi-sig-proposal-builder-and-simulator) · [hardware](https://github.com/pixel-journey/wax-hardware-wallet-integration-patterns)

Official: [WAX permissions](https://docs.wax.io/build/core-concepts/permissions) · [WharfKit](https://wharfkit.com/). Tests do not broadcast.

[EDUCATION.md](./EDUCATION.md) · [POLICY.md](./POLICY.md)

MIT — Pixel Journey
