import { describe, expect, it } from "vitest";
import type { PermissionGraph } from "./types";
import {
  dangerWeight,
  isCleanGraph,
  isCriticalGraph,
  isHighGraph,
  scoredPoints,
} from "./severityFlags";

function graph(over: Partial<PermissionGraph["permissions"]>): PermissionGraph {
  return {
    account: "demo",
    lastUpdated: "2026-01-01T00:00:00Z",
    permissions: {
      owner: {
        name: "owner",
        threshold: 2,
        keys: [
          { key: "PUB_K1_A", weight: 1 },
          { key: "PUB_K1_B", weight: 1 },
        ],
        accounts: [],
      },
      active: {
        name: "active",
        parent: "owner",
        threshold: 1,
        keys: [{ key: "PUB_K1_HOT", weight: 1 }],
        accounts: [],
      },
      ...over,
    },
  };
}

describe("severity flags", () => {
  it("scores a two-key owner as clean and an empty owner as critical", () => {
    const clean = graph({});
    expect(isCleanGraph(clean)).toBe(true);
    expect(scoredPoints(clean)).toBe(0);

    const broken = graph({
      owner: {
        name: "owner",
        threshold: 2,
        keys: [],
        accounts: [],
      },
      active: {
        name: "active",
        parent: "owner",
        threshold: 5,
        keys: [{ key: "PUB_K1_HOT", weight: 1 }],
        accounts: [],
      },
    });
    expect(isCriticalGraph(broken)).toBe(true);
    expect(dangerWeight(broken)).toBeGreaterThanOrEqual(70);
    expect(isHighGraph(broken)).toBe(false);
  });
});
