import type { HouseholdMember, MemberKind } from "./types";

/** Part de portion adulte mangée par tranche d'âge (repères usuels, arrondis). */
export const PORTION_FACTOR: Record<MemberKind, number> = {
  adulte: 1,
  ado: 1,
  enfant: 0.75,
  petit: 0.5,
};

export const MEMBER_KINDS: MemberKind[] = ["adulte", "ado", "enfant", "petit"];

/** Portions exactes du foyer (ex. 2 adultes + 1 enfant = 2,75). */
export function householdPortions(members: HouseholdMember[]): number {
  return members.reduce((n, m) => n + PORTION_FACTOR[m.kind], 0);
}

/** Nombre de portions à cuisiner par repas (arrondi au-dessus, entre 1 et 8). */
export function householdServings(members: HouseholdMember[]): number {
  return Math.min(8, Math.max(1, Math.ceil(householdPortions(members) - 1e-9)));
}
