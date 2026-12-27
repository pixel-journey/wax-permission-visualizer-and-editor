/**
 * Unsigned eosio::updateauth a wallet can submit.
 * Refusals stay in previewUpdateAuth. This file does not broadcast.
 *
 * Authorization on the action:
 * - changing owner is signed by owner
 * - anything else is signed by its parent (active is usually signed by owner)
 * That is the common tree, not a proof the account is shaped that way.
 */

import { previewUpdateAuth, type UpdateAuth } from "./updateauth";

export type ChainAction = {
  account: string;
  name: string;
  authorization: { actor: string; permission: string }[];
  data: Record<string, unknown>;
};

export function buildUpdateAuthAction(
  update: UpdateAuth
): { ok: false; reason: string } | { ok: true; action: ChainAction; executed: false; warnings: string[]; delayed: boolean } {
  const preview = previewUpdateAuth(update);
  if (!preview.ok) return preview;

  const signer = update.permission === "owner" ? "owner" : update.parent;
  return {
    ok: true,
    executed: false,
    warnings: preview.warnings,
    delayed: preview.delayed,
    action: {
      account: "eosio",
      name: "updateauth",
      authorization: [{ actor: update.account, permission: signer }],
      data: {
        account: update.account,
        permission: update.permission,
        parent: update.parent,
        auth: {
          threshold: update.threshold,
          keys: update.keys ?? [],
          accounts: (update.accounts ?? []).map((row) => ({
            permission: { actor: row.actor, permission: row.permission },
            weight: row.weight,
          })),
          waits: update.waits ?? [],
        },
      },
    },
  };
}
