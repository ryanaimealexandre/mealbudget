-- Index sur les clés étrangères vers le catalogue (recommandation de l'advisor Supabase).
create index if not exists planned_meals_recipe_idx on public.planned_meals (recipe_id);
create index if not exists shopping_list_items_ingredient_idx on public.shopping_list_items (ingredient_id);
