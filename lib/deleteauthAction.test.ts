import { describe, expect, it } from "vitest";
import { buildDeleteAuthAction, preferUnlinkBeforeDelete } from "./deleteauthAction";

describe("deleteauth action", () => {
  it("builds for a custom permission and refuses owner", () => {
    const ok = buildDeleteAuthAction({ account: "alice", permission: "claim" });
    expect(ok.ok).toBe(true);
    if (ok.ok) {
      expect(ok.executed).toBe(false);
      expect(ok.action.name).toBe("deleteauth");
      expect(ok.action.data.permission).toBe("claim");
    }
    expect(buildDeleteAuthAction({ account: "alice", permission: "owner" }).ok).toBe(false);
    expect(buildDeleteAuthAction({ account: "alice", permission: "active" }).ok).toBe(false);
    expect(preferUnlinkBeforeDelete()).toBe(true);
  });
});
