/**
 * Unsigned eosio::linkauth / unlinkauth bodies.
 * previewLinkAuth in updateauth.ts owns the safety refusals.
 * This file turns an accepted plan into an action shape. Not broadcast.
 */

import { AUTH_ACTIONS, previewLinkAuth } from "./updateauth";

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;

export type Auth = { actor: string; permission: string };

export type ChainAction = {
  account: string;
  name: string;
  authorization: Auth[];
  data: Record<string, unknown>;
};

export function buildLinkAuthAction(input: {
  account: string;
  code: string;
  type: string;
  requirement: string;
  /** Permission that authorizes the linkauth itself (usually active). */
  authPermission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction; warning?: string } {
  if (!NAME.test(input.account)) return { ok: false, reason: "account must be an Antelope name" };
  const preview = previewLinkAuth(input.code, input.type, input.requirement);
  if (!preview.ok) return preview;
  return {
    ok: true,
    warning: preview.warning,
    action: {
      account: "eosio",
      name: "linkauth",
      authorization: [
        { actor: input.account, permission: input.authPermission ?? "active" },
      ],
      data: {
        account: input.account,
        code: input.code,
        type: input.type,
        requirement: input.requirement,
      },
    },
  };
}

export function buildUnlinkAuthAction(input: {
  account: string;
  code: string;
  type: string;
  authPermission?: string;
}): { ok: false; reason: string } | { ok: true; action: ChainAction } {
  if (!NAME.test(input.account) || !NAME.test(input.code) || !NAME.test(input.type)) {
    return { ok: false, reason: "account, code, and type must be Antelope names" };
  }
  return {
    ok: true,
    action: {
      account: "eosio",
      name: "unlinkauth",
      authorization: [
        { actor: input.account, permission: input.authPermission ?? "active" },
      ],
      data: {
        account: input.account,
        code: input.code,
        type: input.type,
      },
    },
  };
}

/** Linking eosio.token::transfer to a session key is high severity. */
export function transferLinkSeverity(code: string, type: string): "high" | "none" {
  return code === "eosio.token" && type === "transfer" ? "high" : "none";
}

/** Authority-changing actions must never be session-linked. */
export function isAuthorityAction(code: string, type: string): boolean {
  return code === "eosio" && (AUTH_ACTIONS as readonly string[]).includes(type);
}
