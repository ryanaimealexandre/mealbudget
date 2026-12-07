import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { INGREDIENTS, RECIPES } from "./index";

/**
 * Les repas enregistrés en base pointent vers public.recipes / public.ingredients
 * (clés étrangères). Après tout ajout au catalogue, il faut régénérer supabase/seed.sql
 * (`npm run db:seed:generate`) ET l'appliquer à la base de production, sinon
 * l'enregistrement des menus contenant les nouveautés échoue.
 */
describe("supabase/seed.sql", () => {
  it("contient tout le catalogue", () => {
    const sql = readFileSync(resolve(process.cwd(), "supabase", "seed.sql"), "utf8");
    for (const r of RECIPES) expect(sql.includes(`"id":"${r.id}"`), `recette ${r.id}`).toBe(true);
    for (const i of INGREDIENTS) expect(sql.includes(`"id":"${i.id}"`), `ingrédient ${i.id}`).toBe(true);
  });
});
