/**
 * Génère supabase/seed.sql à partir du catalogue TypeScript (source unique).
 * Usage : npm run db:seed:generate
 *
 * Format compact : les données sont passées en JSON et insérées avec
 * jsonb_to_recordset (idempotent : upsert + remplacement des ingrédients des recettes).
 * Les prix insérés sont les prix INDICATIFS du catalogue.
 */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { INGREDIENTS } from "../src/lib/catalog/ingredients";
import { RECIPES } from "../src/lib/catalog/recipes";

const json = (data: unknown) => `$json$${JSON.stringify(data)}$json$::jsonb`;

const ingredients = INGREDIENTS.map((i) => ({
  id: i.id,
  name: i.name,
  category: i.category,
  unit: i.unit,
  pack_size: i.pack.size,
  pack_label: i.pack.label,
  indicative_price: i.pack.price,
  kcal: i.kcal,
  origin: i.origin,
  allergens: i.allergens,
  storage: i.storage,
  perishable: i.perishable,
  pantry: Boolean(i.pantry),
}));

const recipes = RECIPES.map((r) => ({
  id: r.id,
  slug: r.slug,
  name: r.name,
  description: r.description,
  kind: r.kind,
  emoji: r.emoji,
  hue: r.hue,
  prep_minutes: r.prepMinutes,
  difficulty: r.difficulty,
  equipment: r.equipment,
  steps: r.steps,
  meal_prep: Boolean(r.mealPrep),
  tips: r.tips ?? null,
}));

// Format compact [recette, ingrédient, quantité, facultatif]
const links = RECIPES.flatMap((r) => r.ingredients.map((ri) => [r.id, ri.id, ri.qty, Boolean(ri.optional)]));

const statements = [
  `-- 1/3 Ingrédients
insert into public.ingredients (id, name, category, unit, pack_size, pack_label, indicative_price, kcal, origin, allergens, storage, perishable, pantry)
select id, name, category, unit, pack_size, pack_label, indicative_price, kcal, origin, allergens, storage, perishable, pantry
from jsonb_to_recordset(${json(ingredients)}) as x(id text, name text, category text, unit text, pack_size numeric, pack_label text, indicative_price numeric, kcal numeric, origin text, allergens text[], storage text, perishable boolean, pantry boolean)
on conflict (id) do update set name = excluded.name, category = excluded.category, unit = excluded.unit, pack_size = excluded.pack_size,
  pack_label = excluded.pack_label, indicative_price = excluded.indicative_price, kcal = excluded.kcal, origin = excluded.origin,
  allergens = excluded.allergens, storage = excluded.storage, perishable = excluded.perishable, pantry = excluded.pantry, updated_at = now();`,
  `-- 2/3 Recettes
insert into public.recipes (id, slug, name, description, kind, emoji, hue, prep_minutes, difficulty, equipment, steps, meal_prep, tips)
select id, slug, name, description, kind, emoji, hue, prep_minutes, difficulty, equipment, steps, meal_prep, tips
from jsonb_to_recordset(${json(recipes)}) as x(id text, slug text, name text, description text, kind text, emoji text, hue smallint, prep_minutes smallint, difficulty smallint, equipment text[], steps text[], meal_prep boolean, tips text)
on conflict (id) do update set slug = excluded.slug, name = excluded.name, description = excluded.description, kind = excluded.kind,
  emoji = excluded.emoji, hue = excluded.hue, prep_minutes = excluded.prep_minutes, difficulty = excluded.difficulty,
  equipment = excluded.equipment, steps = excluded.steps, meal_prep = excluded.meal_prep, tips = excluded.tips, updated_at = now();`,
  `-- 3/3 Ingrédients des recettes
delete from public.recipe_ingredients where recipe_id in (select jsonb_array_elements_text(${json(recipes.map((r) => r.id))}));
insert into public.recipe_ingredients (recipe_id, ingredient_id, qty, optional)
select e->>0, e->>1, (e->>2)::numeric, (e->>3)::boolean
from jsonb_array_elements(${json(links)}) as e;`,
];

const header = [
  "-- Fichier généré par scripts/generate-seed.ts — ne pas modifier à la main.",
  "-- Prix indicatifs (estimations), non issus d'un relevé en magasin.",
  "",
];
const out = resolve(process.cwd(), "supabase", "seed.sql");
writeFileSync(out, [...header, "begin;", ...statements, "commit;", ""].join("\n\n"), "utf8");
console.log(`✓ ${INGREDIENTS.length} ingrédients, ${RECIPES.length} recettes, ${links.length} liens écrits dans ${out}`);
