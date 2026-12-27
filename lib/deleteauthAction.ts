/**
 * Unsigned eosio::deleteauth a wallet can submit.
 * previewDeleteAuth owns the refusals for owner and active.
 * Does not check whether the permission is still linked — the chain will.
 * Does not broadcast.
 */

import { previewDeleteAuth } from "./updateauth";

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;

export type ChainAction = {
  account: string;
  name: string;
  authorization: { actor: string; permission: string }[];
  data: Record<string, unknown>;
};

export function buildDeleteAuthAction(input: {
  account: string;
  permission: string;
  /** Permission that authorizes the delete (usually active or owner). */
  authPermission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; executed: false } {
  if (!NAME.test(input.account)) return { ok: false, reason: "account must be an Antelope name" };
  const preview = previewDeleteAuth(input.permission);
  if (!preview.ok) return preview;

  return {
    ok: true,
    executed: false,
    action: {
      account: "eosio",
      name: "deleteauth",
      authorization: [
        { actor: input.account, permission: input.authPermission ?? "active" },
      ],
      data: {
        account: input.account,
        permission: input.permission,
      },
    },
  };
}

/** unlinkauth first when the permission still has linked actions. */
export function preferUnlinkBeforeDelete(): true {
  return true;
}
