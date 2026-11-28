import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { OFFERS } from "../billing/plans";
import { STUDENT_FILTERS } from "../catalog/student-filters";
import { EN } from "./messages-en";

/** Tous les fichiers .ts/.tsx sous un dossier. */
function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(tsx?|ts)$/.test(name) && !name.endsWith(".test.ts") ? [p] : [];
  });
}

/** Chaînes passées littéralement à t("…"), à <T>…</T> ou au titre / à la description de <PageHeader>. */
function extractKeys(source: string): string[] {
  // Les commentaires (exemples d'utilisation) ne comptent pas.
  const code = source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  const keys: string[] = [];
  const re = /\bt\(\s*"((?:[^"\\]|\\.)*)"/g;
  for (const m of code.matchAll(re)) keys.push(JSON.parse(`"${m[1]}"`));
  for (const m of code.matchAll(/<T(?:\s[^>]*)?>\s*(?:\{\s*"((?:[^"\\]|\\.)*)"\s*\}|([^<{]+?))\s*<\/T>/g)) {
    keys.push(m[1] !== undefined ? JSON.parse(`"${m[1]}"`) : m[2].trim());
  }
  for (const m of code.matchAll(/<PageHeader\b[^>]*?\b(?:title|description)="([^"]+)"/g)) keys.push(m[1]);
  for (const m of code.matchAll(/<PageHeader\b[\s\S]*?\/>/g)) {
    for (const a of m[0].matchAll(/\b(?:title|description)="([^"]+)"/g)) keys.push(a[1]);
  }
  return keys;
}
// NB : les clés passées par variable (ex. t(item.label)) ne sont pas détectées : elles
// doivent être ajoutées à la main dans messages-en.ts.

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("traduction anglaise de l'application", () => {
  const root = join(process.cwd(), "src");
  const sources = [...files(join(root, "components")), ...files(join(root, "app")), ...files(join(root, "lib"))];
  const keys = new Map<string, string>();
  for (const f of sources) for (const k of extractKeys(readFileSync(f, "utf8"))) keys.set(k, f);

  it("trouve des textes à traduire", () => {
    expect(keys.size).toBeGreaterThan(20);
  });

  it("traduit chaque t(\"…\") de l'application", () => {
    const missing = [...keys].filter(([k]) => !(k in EN)).map(([k, f]) => `${f.replace(root, "src")} → ${k}`);
    expect(missing).toEqual([]);
  });

  it("traduit les textes passés par variable (offres, filtres)", () => {
    const texts = [
      ...STUDENT_FILTERS.flatMap((f) => [f.label, f.description ?? ""]),
      ...Object.values(OFFERS).flatMap((o) => [o.name, o.tagline, o.period, ...o.features]),
    ].filter((s) => s && s !== "Premium");
    expect(texts.filter((s) => !(s in EN))).toEqual([]);
  });

  it("garde les mêmes paramètres {…} dans la traduction", () => {
    const wrong = Object.entries(EN)
      .filter(([fr, en]) => placeholders(fr).join() !== placeholders(en).join())
      .map(([fr]) => fr);
    expect(wrong).toEqual([]);
  });
});
