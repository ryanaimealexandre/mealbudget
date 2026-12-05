import { describe, expect, it } from "vitest";
import { diffShopping, mergeShopping, sameShopping } from "./shopping-merge";

const empty = { checked: {}, packs: {}, removed: {} };

describe("diffShopping", () => {
  it("ne renvoie que les produits modifiés", () => {
    const prev = { checked: { a: true }, packs: { b: 2 }, removed: {} };
    const next = { checked: { a: true, c: true }, packs: {}, removed: { d: true } };
    expect(diffShopping(prev, next)).toEqual({ c: { checked: true }, b: { packs: null }, d: { removed: true } });
  });
  it("ignore false contre absent", () => {
    expect(diffShopping({ checked: { a: false }, packs: {}, removed: {} }, empty)).toEqual({});
  });
});

describe("mergeShopping", () => {
  it("prend l'état du serveur sauf pour les modifications locales en attente", () => {
    const local = { checked: { a: true, b: true }, packs: { a: 3 }, removed: {} };
    const remote = { checked: { c: true }, packs: { a: 1 }, removed: { b: true } };
    const merged = mergeShopping(local, remote, new Set(["a"]));
    expect(merged).toEqual({ checked: { a: true, c: true }, packs: { a: 3 }, removed: { b: true } });
    expect(sameShopping(merged, remote)).toBe(false);
  });
});
