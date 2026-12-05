import type { ShoppingUserState } from "../engine/shopping";

export type ShoppingChange = { checked?: boolean; removed?: boolean; packs?: number | null };

/** Différences entre deux états de liste (seuls les produits modifiés). */
export function diffShopping(prev: ShoppingUserState, next: ShoppingUserState): Record<string, ShoppingChange> {
  const patch: Record<string, ShoppingChange> = {};
  const keys = new Set([
    ...Object.keys(prev.checked),
    ...Object.keys(next.checked),
    ...Object.keys(prev.removed),
    ...Object.keys(next.removed),
    ...Object.keys(prev.packs),
    ...Object.keys(next.packs),
  ]);
  for (const id of keys) {
    const change: ShoppingChange = {};
    if (Boolean(prev.checked[id]) !== Boolean(next.checked[id])) change.checked = Boolean(next.checked[id]);
    if (Boolean(prev.removed[id]) !== Boolean(next.removed[id])) change.removed = Boolean(next.removed[id]);
    if ((prev.packs[id] ?? null) !== (next.packs[id] ?? null)) change.packs = next.packs[id] ?? null;
    if (Object.keys(change).length > 0) patch[id] = change;
  }
  return patch;
}

/**
 * Fusionne l'état reçu du serveur avec l'état local : le serveur fait foi, sauf pour
 * les produits modifiés localement et pas encore envoyés.
 */
export function mergeShopping(local: ShoppingUserState, remote: ShoppingUserState, pending: Set<string>): ShoppingUserState {
  const pick = <T,>(field: keyof ShoppingUserState) => {
    const out: Record<string, T> = {};
    const src = remote[field] as Record<string, T>;
    for (const [id, v] of Object.entries(src)) if (!pending.has(id)) out[id] = v;
    for (const [id, v] of Object.entries(local[field] as Record<string, T>)) if (pending.has(id)) out[id] = v;
    return out;
  };
  return { checked: pick<boolean>("checked"), removed: pick<boolean>("removed"), packs: pick<number>("packs") };
}

export function sameShopping(a: ShoppingUserState, b: ShoppingUserState): boolean {
  return Object.keys(diffShopping(a, b)).length === 0;
}
