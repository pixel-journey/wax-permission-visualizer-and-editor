/**
 * Unsent updateauth / deleteauth / linkauth shapes.
 * Nothing here is broadcast. A chain that accepts an unsatisfiable owner
 * locks the account. This lab will not build that action.
 *
 * Protocol notes this file treats as hard refusals:
 * - owner must have an empty parent
 * - a permission cannot be its own parent
 * - threshold must be at least 1
 * - every weight must be at least 1
 * - owner and active cannot be deleted
 *
 * Safety refusals, even if a node would accept them:
 * - owner whose keys, accounts, and waits cannot meet the threshold
 * - linkauth of eosio::updateauth, deleteauth, linkauth, unlinkauth, or canceldelay
 */

const NAME = /^(?!.*\.\.)(?!\.)(?!.*\.$)[a-z1-5.]{1,12}$/;

/** Actions a hot key must never be linked to. They change authority itself. */
export const AUTH_ACTIONS = ["updateauth", "deleteauth", "linkauth", "unlinkauth", "canceldelay"] as const;

export type AuthKey = { key: string; weight: number };
export type AuthAccount = { actor: string; permission: string; weight: number };
export type AuthWait = { wait_sec: number; weight: number };

export type UpdateAuth = {
  account: string;
  permission: string;
  parent: string;
  threshold: number;
  keys?: readonly AuthKey[];
  accounts?: readonly AuthAccount[];
  waits?: readonly AuthWait[];
};

export type UpdatePreview =
  | { ok: false; reason: string }
  | {
      ok: true;
      action: "updateauth";
      executed: false;
      delayed: boolean;
      warnings: string[];
    };

function fail(reason: string): { ok: false; reason: string } {
  return { ok: false, reason };
}

function weightOf(rows: readonly { weight: number }[] | undefined): number | { ok: false; reason: string } {
  let sum = 0;
  for (const row of rows ?? []) {
    if (!Number.isInteger(row.weight) || row.weight < 1) return fail("every weight must be an integer of at least 1");
    sum += row.weight;
  }
  return sum;
}

/** Keys plus account authorities. Waits are not included. */
export function immediateWeight(update: UpdateAuth): number | { ok: false; reason: string } {
  const keys = weightOf(update.keys);
  if (typeof keys !== "number") return keys;
  const accounts = weightOf(update.accounts);
  if (typeof accounts !== "number") return accounts;
  return keys + accounts;
}

export function waitWeight(update: UpdateAuth): number | { ok: false; reason: string } {
  for (const wait of update.waits ?? []) {
    if (!Number.isInteger(wait.wait_sec) || wait.wait_sec < 1) {
      return fail("a wait must be at least 1 second");
    }
  }
  return weightOf(update.waits);
}

export function isSelfActiveOnOwner(update: UpdateAuth): boolean {
  if (update.permission !== "owner") return false;
  return (update.accounts ?? []).some(
    (row) => row.actor === update.account && row.permission === "active"
  );
}

export function previewUpdateAuth(update: UpdateAuth): UpdatePreview {
  if (!NAME.test(update.account)) return fail("account must be an Antelope name");
  if (!NAME.test(update.permission)) return fail("permission must be an Antelope name");
  if (update.permission === "owner") {
    if (update.parent !== "") return fail("owner cannot have a parent");
  } else {
    if (!NAME.test(update.parent)) return fail("parent must be an Antelope name");
    if (update.parent === update.permission) return fail("a permission cannot be its own parent");
  }
  if (!Number.isInteger(update.threshold) || update.threshold < 1) {
    return fail("threshold must be an integer of at least 1");
  }
  for (const key of update.keys ?? []) {
    if (!key.key.startsWith("PUB_") && !key.key.startsWith("EOS")) {
      return fail("key must be a public key, never a private key");
    }
  }
  for (const account of update.accounts ?? []) {
    if (!NAME.test(account.actor) || !NAME.test(account.permission)) {
      return fail("account authority actor and permission must be Antelope names");
    }
  }

  const immediate = immediateWeight(update);
  if (typeof immediate !== "number") return immediate;
  const waits = waitWeight(update);
  if (typeof waits !== "number") return waits;
  if (immediate + waits < update.threshold) {
    return fail(
      update.permission === "owner"
        ? "owner cannot meet its threshold, even after waits; this lab will not build a locked owner"
        : `${update.permission} cannot meet its threshold, even after waits`
    );
  }

  const warnings: string[] = [];
  const delayed = immediate < update.threshold;
  if (delayed) {
    warnings.push("immediate keys and accounts miss the threshold; only a delayed transaction can satisfy it");
  }
  if (isSelfActiveOnOwner(update)) {
    warnings.push(`${update.account}@active on its own owner lets a hot key rewrite owner`);
  }
  if (update.permission === "active" && update.parent !== "owner") {
    warnings.push("active usually parents to owner");
  }

  return { ok: true, action: "updateauth", executed: false, delayed, warnings };
}

/** owner and active are not deletable. A custom permission can be removed only when nothing is linked to it. This lab does not check links. */
export function previewDeleteAuth(permission: string): { ok: false; reason: string } | { ok: true; action: "deleteauth"; executed: false } {
  if (permission === "owner" || permission === "active") {
    return fail(`${permission} cannot be deleted`);
  }
  if (!NAME.test(permission)) return fail("permission must be an Antelope name");
  return { ok: true, action: "deleteauth", executed: false };
}

/**
 * linkauth(code, type, requirement).
 * Linking the authority actions to a session key lets that key change owner.
 */
export function previewLinkAuth(
  code: string,
  type: string,
  requirement: string
): { ok: false; reason: string } | { ok: true; action: "linkauth"; executed: false; warning?: string } {
  if (!NAME.test(code) || !NAME.test(type) || !NAME.test(requirement)) {
    return fail("code, type, and requirement must be Antelope names");
  }
  if (requirement === "owner" || requirement === "active") {
    return fail("linkauth is for a custom permission; owner and active already satisfy their children");
  }
  if (code === "eosio" && (AUTH_ACTIONS as readonly string[]).includes(type)) {
    return fail(`do not link eosio::${type} to a custom permission`);
  }
  const warning =
    code === "eosio.token" && type === "transfer"
      ? "this session key can send tokens"
      : undefined;
  return { ok: true, action: "linkauth", executed: false, warning };
}
