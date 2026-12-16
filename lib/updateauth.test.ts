import { describe, expect, it } from "vitest";
import { previewDeleteAuth, previewLinkAuth, previewUpdateAuth } from "./updateauth";

const KEY = "PUB_K1_EXAMPLE";

describe("updateauth", () => {
  it("builds a normal owner and refuses the locks", () => {
    const ok = previewUpdateAuth({
      account: "alice",
      permission: "owner",
      parent: "",
      threshold: 1,
      keys: [{ key: KEY, weight: 1 }],
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.executed).toBe(false);
      expect(ok.delayed).toBe(false);
      expect(ok.warnings).toEqual([]);
    }

    expect(
      previewUpdateAuth({
        account: "alice",
        permission: "owner",
        parent: "active",
        threshold: 1,
        keys: [{ key: KEY, weight: 1 }],
      }).ok
    ).toBe(false);

    expect(
      previewUpdateAuth({
        account: "alice",
        permission: "owner",
        parent: "",
        threshold: 2,
        keys: [{ key: KEY, weight: 1 }],
      }).ok
    ).toBe(false);

    const delayed = previewUpdateAuth({
      account: "alice",
      permission: "owner",
      parent: "",
      threshold: 2,
      keys: [{ key: KEY, weight: 1 }],
      waits: [{ wait_sec: 86400, weight: 1 }],
    });
    expect(delayed.ok).toBe(true);
    if (delayed.ok) expect(delayed.delayed).toBe(true);

    const hot = previewUpdateAuth({
      account: "alice",
      permission: "owner",
      parent: "",
      threshold: 1,
      accounts: [{ actor: "alice", permission: "active", weight: 1 }],
    });
    expect(hot.ok).toBe(true);
    if (hot.ok) expect(hot.warnings.join(" ")).toMatch(/hot key/);

    expect(previewDeleteAuth("owner").ok).toBe(false);
    expect(previewDeleteAuth("active").ok).toBe(false);
    expect(previewDeleteAuth("claim").ok).toBe(true);

    expect(previewLinkAuth("eosio", "updateauth", "claim").ok).toBe(false);
    expect(previewLinkAuth("eosio", "deleteauth", "claim").ok).toBe(false);
    const transfer = previewLinkAuth("eosio.token", "transfer", "claim");
    expect(transfer.ok).toBe(true);
    if (transfer.ok) expect(transfer.warning).toMatch(/send tokens/);
  });
});
