import { describe, expect, it } from "vitest";
import { buildUpdateAuthAction } from "./updateauthAction";

describe("updateauth action", () => {
  it("builds the eosio auth object and refuses a locked owner", () => {
    const ok = buildUpdateAuthAction({
      account: "alice",
      permission: "active",
      parent: "owner",
      threshold: 1,
      keys: [{ key: "PUB_K1_EXAMPLE", weight: 1 }],
    });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.executed).toBe(false);
      expect(ok.action.name).toBe("updateauth");
      expect(ok.action.authorization[0]?.permission).toBe("owner");
      const auth = ok.action.data.auth as { threshold: number; keys: unknown[] };
      expect(auth.threshold).toBe(1);
      expect(auth.keys).toHaveLength(1);
    }

    expect(
      buildUpdateAuthAction({
        account: "alice",
        permission: "owner",
        parent: "",
        threshold: 2,
        keys: [{ key: "EOS" + "1".repeat(10), weight: 1 }],
      }).ok
    ).toBe(false);
  });
});
