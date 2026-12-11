/**
 * Labels on the permission-graph severity score.
 * Tests do not broadcast.
 */

import { graphSeverity } from "./graphSeverity";
import type { PermissionGraph } from "./types";

export function isCleanGraph(graph: PermissionGraph): boolean {
  const row = graphSeverity(graph);
  return row.score === 0 && row.label === "low" && row.dangerCount === 0 && row.warningCount === 0;
}

export function isCriticalGraph(graph: PermissionGraph): boolean {
  return graphSeverity(graph).label === "critical";
}

export function isHighGraph(graph: PermissionGraph): boolean {
  return graphSeverity(graph).label === "high";
}

/** Score contribution from danger and warning rows only. Info is not scored. */
export function scoredPoints(graph: PermissionGraph): number {
  const row = graphSeverity(graph);
  return row.dangerCount * 35 + row.warningCount * 12;
}

export function dangerWeight(graph: PermissionGraph): number {
  return graphSeverity(graph).dangerCount * 35;
}
