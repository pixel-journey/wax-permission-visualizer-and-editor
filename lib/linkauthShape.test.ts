import { describe, expect, it } from "vitest";
import {
  buildLinkAuthAction,
  buildUnlinkAuthAction,
  isAuthorityAction,
  transferLinkSeverity,
} from "./linkauthShape";

describe("linkauth shapes", () => {
  it("builds link/unlink and refuses authority actions", () => {
    const ok = buildLinkAuthAction({
      account: "alice",
      code: "pxfarm.game",
      type: "claim",
      requirement: "game",
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(ok.action.name).toBe("linkauth");

    expect(
      buildLinkAuthAction({
        account: "alice",
        code: "eosio",
        type: "updateauth",
        requirement: "game",
      }).ok
    ).toBe(false);

    expect(
      buildLinkAuthAction({
        account: "alice",
        code: "eosio.token",
        type: "transfer",
        requirement: "game",
      }).ok
    ).toBe(true);
    expect(transferLinkSeverity("eosio.token", "transfer")).toBe("high");
    expect(isAuthorityAction("eosio", "linkauth")).toBe(true);

    const un = buildUnlinkAuthAction({
      account: "alice",
      code: "pxfarm.game",
      type: "claim",
    });
    expect(un.ok).toBe(true);
    if (un.ok) expect(un.action.name).toBe("unlinkauth");
  });
});
