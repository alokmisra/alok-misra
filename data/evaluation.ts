// ─────────────────────────────────────────────────────────────────────────────
//  evaluation.ts  –  Evaluation portal group configuration
//  Edited from the admin panel (stored in content/evaluation-groups.json).
//  The name and deadline are fetched live from the evaluator backend; the
//  fallback values are only shown if that request fails.
// ─────────────────────────────────────────────────────────────────────────────
import data from "./content/evaluation-groups.json";

export interface EvaluationGroupConfig {
  /** Access token issued by the evaluator backend for this group */
  token: string;
  /** Group name used in the submit URL and shown if the backend is unreachable */
  fallbackName: string;
  /** Unix timestamp (seconds) shown if the backend is unreachable; 0 = no deadline */
  fallbackExpiresAt: number;
}

export const evaluationGroups: readonly EvaluationGroupConfig[] = data;

/** Look up a group's access token by its name (as used in the submit URL) */
export function getGroupToken(groupName: string): string | undefined {
  return evaluationGroups.find((g) => g.fallbackName === groupName)?.token;
}
