import type { Allergen, Diet, Equipment, Ingredient, MealSlot } from "../../domain/types";

/**
 * English version of the catalogue (British English, for English speakers living
 * in France / Europe). Prices stay in euros: they are indicative estimates for
 * French discount supermarkets. Completeness is checked by `catalog-en.test.ts`.
 */

export type IngredientEn = { name: string; pack: string; piece?: { one: string; many: string } };
export type RecipeEn = { slug: string; name: string; description: string; steps: string[]; tips?: string };

export const INGREDIENTS_EN: Record<string, IngredientEn> = {
  pates: { name: "Pasta", pack: "500 g pack" },
  riz: { name: "Long-grain rice", pack: "1 kg pack" },
  semoule: { name: "Couscous (durum wheat semolina)", pack: "1 kg pack" },
  nouilles: { name: "Chinese noodles", pack: "250 g pack" },
  "lentilles-corail": { name: "Red lentils", pack: "500 g pack" },
  "lentilles-vertes": { name: "Green lentils", pack: "500 g pack" },
  "flocons-avoine": { name: "Rolled oats", pack: "500 g pack" },
  farine: { name: "Plain flour", pack: "1 kg pack" },
  "pommes-de-terre": { name: "Potatoes", pack: "2.5 kg net" },
  "pain-mie": { name: "Sliced sandwich bread", pack: "500 g loaf" },
  tortillas: { name: "Wheat tortillas", pack: "Pack of 8", piece: { one: "tortilla", many: "tortillas" } },
  "tomates-concassees": { name: "Chopped tomatoes", pack: "400 g tin" },
  "concentre-tomate": { name: "Tomato purée", pack: "140 g tin" },
  "pois-chiches": { name: "Chickpeas (drained)", pack: "400 g tin (265 g drained)" },
  "haricots-rouges": { name: "Kidney beans (drained)", pack: "400 g tin (250 g drained)" },
  mais: { name: "Sweetcorn (drained)", pack: "Tin, 285 g drained" },
  thon: { name: "Tuna in brine (drained)", pack: "140 g tin (104 g drained)" },
  sardines: { name: "Sardines in oil", pack: "135 g tin" },
  "lait-coco": { name: "Coconut milk", pack: "400 ml tin" },
  compote: { name: "Unsweetened apple compote", pack: "4 × 100 g pots" },
  oignon: { name: "Brown onions", pack: "1 kg net" },
  ail: { name: "Garlic", pack: "Net, ~100 g" },
  carottes: { name: "Carrots", pack: "1 kg bag" },
  courgettes: { name: "Courgettes", pack: "1 kg" },
  tomates: { name: "Tomatoes", pack: "1 kg" },
  poivrons: { name: "Peppers", pack: "Pack of 3 (~450 g)" },
  champignons: { name: "White mushrooms", pack: "500 g punnet" },
  concombre: { name: "Cucumber", pack: "1 (~400 g)" },
  citron: { name: "Lemons", pack: "Net of 4", piece: { one: "lemon", many: "lemons" } },
  bananes: { name: "Bananas", pack: "Bunch, ~1 kg (6)", piece: { one: "banana", many: "bananas" } },
  pommes: { name: "Apples", pack: "1 kg bag (6)", piece: { one: "apple", many: "apples" } },
  "epinards-surgeles": { name: "Frozen chopped spinach", pack: "1 kg bag" },
  "poelee-legumes": { name: "Frozen stir-fry vegetables", pack: "1 kg bag" },
  "petits-pois": { name: "Frozen peas", pack: "1 kg bag" },
  "haricots-verts": { name: "Frozen green beans", pack: "1 kg bag" },
  "fruits-rouges": { name: "Frozen mixed berries", pack: "500 g bag" },
  "poisson-blanc": { name: "Frozen white fish fillets", pack: "1 kg bag" },
  oeufs: { name: "Eggs", pack: "Box of 6", piece: { one: "egg", many: "eggs" } },
  "poulet-filet": { name: "Chicken breast fillets", pack: "500 g tray" },
  "poulet-cuisses": { name: "Chicken thighs", pack: "1 kg tray" },
  "boeuf-hache": { name: "Minced beef (15% fat)", pack: "500 g tray" },
  lardons: { name: "Smoked bacon lardons", pack: "2 × 100 g" },
  jambon: { name: "Cooked ham", pack: "4 slices (160 g)" },
  tofu: { name: "Plain tofu", pack: "400 g block" },
  lait: { name: "Semi-skimmed milk", pack: "1 L carton" },
  "boisson-soja": { name: "Soya drink", pack: "1 L carton" },
  beurre: { name: "Unsalted butter", pack: "250 g block" },
  emmental: { name: "Grated Emmental", pack: "200 g bag" },
  mozzarella: { name: "Mozzarella", pack: "125 g ball" },
  creme: { name: "Light crème fraîche", pack: "20 cl pot" },
  yaourt: { name: "Plain yoghurt", pack: "4 × 125 g pots", piece: { one: "yoghurt", many: "yoghurts" } },
  "fromage-blanc": { name: "Fromage blanc (quark)", pack: "500 g pot" },
  confiture: { name: "Jam", pack: "370 g jar" },
  "beurre-cacahuete": { name: "Peanut butter", pack: "350 g jar" },
  levure: { name: "Baking powder", pack: "6 sachets (66 g)" },
  pesto: { name: "Green pesto", pack: "190 g jar" },
  bouillon: { name: "Vegetable stock", pack: "Box of 10 cubes", piece: { one: "cube", many: "cubes" } },
  "sauce-soja": { name: "Soy sauce", pack: "25 cl bottle" },
  moutarde: { name: "Mustard", pack: "210 g jar" },
  curry: { name: "Curry powder", pack: "50 g jar" },
  paprika: { name: "Paprika", pack: "50 g jar" },
  cumin: { name: "Ground cumin", pack: "40 g jar" },
  "herbes-provence": { name: "Herbes de Provence", pack: "20 g jar" },
  huile: { name: "Sunflower oil", pack: "1 L bottle" },
  sel: { name: "Fine salt", pack: "1 kg pack" },
  poivre: { name: "Ground pepper", pack: "50 g jar" },
  sucre: { name: "Caster sugar", pack: "1 kg pack" },
  "cordon-bleu": { name: "Turkey cordon bleu", pack: "Pack of 4 (400 g)", piece: { one: "cordon bleu", many: "cordons bleus" } },
  saucisses: { name: "Frankfurter sausages", pack: "Pack of 10 (350 g)", piece: { one: "sausage", many: "sausages" } },
  merguez: { name: "Merguez sausages (beef & lamb)", pack: "Tray of 6 (~330 g)", piece: { one: "merguez", many: "merguez" } },
  chorizo: { name: "Mild chorizo", pack: "100 g pack" },
  "steak-hache": { name: "Frozen beef burgers (15% fat)", pack: "Box of 10 × 100 g", piece: { one: "burger", many: "burgers" } },
  nuggets: { name: "Frozen chicken nuggets", pack: "500 g box" },
  "poisson-pane": { name: "Frozen breaded fish fingers", pack: "Box of 10 (400 g)", piece: { one: "fish finger", many: "fish fingers" } },
  frites: { name: "Frozen chips", pack: "1 kg bag" },
  gnocchi: { name: "Potato gnocchi", pack: "500 g pack" },
  lasagnes: { name: "Lasagne sheets", pack: "500 g pack" },
  "pate-brisee": { name: "Ready-rolled shortcrust pastry", pack: "230 g roll", piece: { one: "roll", many: "rolls" } },
  "pain-burger": { name: "Burger buns", pack: "Pack of 4", piece: { one: "bun", many: "buns" } },
};

export const RECIPES_EN: Record<string, RecipeEn> = {
  // ─────────── Breakfasts ───────────
  "porridge-banane": {
    slug: "banana-porridge",
    name: "Banana porridge",
    description: "A warm, filling bowl ready in 5 minutes.",
    steps: [
      "Mix the oats and milk in a bowl (microwave) or a small saucepan.",
      "Heat for 2 minutes in the microwave, stirring halfway, or 4 minutes over a low heat.",
      "Slice the half banana and add it on top. Sweeten to taste.",
    ],
  },
  "porridge-pomme": {
    slug: "apple-porridge",
    name: "Apple & sugar porridge",
    description: "The winter version of porridge, with soft diced apple.",
    steps: [
      "Cut the half apple into small cubes.",
      "Mix the oats, milk and apple, then heat for 2 min 30 in the microwave (or 5 minutes over a low heat), stirring.",
      "Leave to rest for 1 minute and add a little sugar.",
    ],
  },
  "porridge-vegan": {
    slug: "vegan-soya-banana-porridge",
    name: "Vegan soya & banana porridge",
    description: "A 100% plant-based porridge made with soya drink.",
    steps: [
      "Mash the half banana with a fork in a bowl.",
      "Add the oats and soya drink and stir.",
      "Heat for 2 minutes in the microwave or 4 minutes in a saucepan, stirring.",
    ],
  },
  "overnight-oats": {
    slug: "no-cook-overnight-oats",
    name: "Overnight oats (no cooking)",
    description: "Made the night before, ready to take away in the morning. No appliance needed.",
    steps: [
      "In a jar, mix the oats, milk and half yoghurt.",
      "Add the half apple, cut into small cubes.",
      "Close the jar and leave in the fridge overnight. Stir before eating.",
    ],
    tips: "Make 2 or 3 jars at once for busy mornings.",
  },
  "yaourt-fruits-rouges": {
    slug: "yoghurt-oats-berries-bowl",
    name: "Yoghurt, oats & berry bowl",
    description: "Fresh and no-cook: take the berries out of the freezer the night before.",
    steps: [
      "The night before, put the frozen berries in a bowl in the fridge to thaw.",
      "In the morning, pour the yoghurt into a bowl, add the oats and then the berries.",
      "Add a little sugar if needed.",
    ],
  },
  "fromage-blanc-compote": {
    slug: "quark-apple-compote-oats",
    name: "Fromage blanc, compote & oats",
    description: "High in protein, no cooking, ready in 2 minutes.",
    steps: ["Spoon the fromage blanc into a bowl.", "Add the compote on top and sprinkle with oats."],
  },
  "bol-banane-compote": {
    slug: "banana-compote-peanut-bowl",
    name: "Banana, compote & peanut bowl",
    description: "Gluten-free, lactose-free and no cooking.",
    steps: ["Slice the banana into a bowl.", "Add the compote and a spoonful of peanut butter on top."],
  },
  "riz-au-lait-soja": {
    slug: "soya-rice-pudding-meal-prep",
    name: "Plant-based rice pudding (meal prep)",
    description: "A vegan, gluten-free breakfast pudding to prepare for 3–4 mornings.",
    steps: [
      "Bring the soya drink and sugar to a simmer.",
      "Add the rice and cook for 25 minutes over a very low heat, stirring often.",
      "Leave to cool, divide into pots and keep in the fridge for up to 3 days. Serve with diced apple.",
    ],
  },
  "tartines-confiture": {
    slug: "bread-butter-and-jam",
    name: "Bread, butter & jam",
    description: "The classic, with a piece of fruit to start the day well.",
    steps: ["Spread the two slices of bread with butter, then jam.", "Serve with an apple."],
  },
  "tartines-cacahuete": {
    slug: "peanut-butter-banana-toast",
    name: "Peanut butter & banana toast",
    description: "Long-lasting energy, 100% plant-based.",
    steps: ["Spread the bread with peanut butter.", "Top with the half banana, sliced."],
  },
  "oeufs-brouilles": {
    slug: "scrambled-eggs-on-toast",
    name: "Scrambled eggs on toast",
    description: "Savoury and high in protein, made in a pan or in the microwave.",
    steps: [
      "Beat the eggs with a pinch of salt and pepper.",
      "Pan: melt the butter, pour in the eggs and stir gently for 2–3 minutes. Microwave: 40 s, stir, then 30 s.",
      "Serve with the slices of bread, toasted if you can.",
    ],
  },
  pancakes: {
    slug: "homemade-pancakes",
    name: "Homemade pancakes",
    description: "Fluffy and very cheap. The batter keeps for 24 h in the fridge.",
    steps: [
      "Mix the flour, sugar and baking powder in a bowl.",
      "Add the beaten egg, then the milk little by little, whisking to avoid lumps.",
      "Lightly oil a hot pan and pour in a small ladle of batter.",
      "Flip when bubbles appear (1–2 minutes) and cook for 1 more minute.",
    ],
  },
  "pain-perdu": {
    slug: "french-toast",
    name: "French toast",
    description: "The best way to rescue stale sandwich bread.",
    steps: [
      "Beat the egg with the milk and half the sugar in a shallow dish.",
      "Dip the slices of bread on both sides.",
      "Fry them in hot butter for 2 minutes on each side, then sprinkle with the rest of the sugar.",
    ],
  },
  "banana-bread": {
    slug: "banana-bread-meal-prep",
    name: "Banana bread (meal prep)",
    description: "A loaf to bake once for several breakfasts.",
    steps: [
      "Preheat the oven to 180 °C (or the air fryer to 160 °C).",
      "Mash the very ripe bananas, then add the eggs, sugar and oil.",
      "Fold in the flour and baking powder without overmixing.",
      "Pour into an oiled tin and bake for 40–45 minutes (30–35 minutes in an air fryer). Check with the tip of a knife.",
    ],
    tips: "Keeps for 4 days wrapped in a clean tea towel or in an airtight box.",
  },

  // ─────────── Pasta ───────────
  "pates-sauce-tomate": {
    slug: "pasta-homemade-tomato-sauce",
    name: "Pasta with homemade tomato sauce",
    description: "The ultimate budget staple, with a real homemade sauce.",
    steps: [
      "Cook the pasta in plenty of salted water (or in the microwave in a large bowl of water, following the packet time + 3 minutes).",
      "Meanwhile, fry the sliced onion and garlic in the oil for 3 minutes.",
      "Add the chopped tomatoes and herbs and simmer for 10 minutes.",
      "Mix with the drained pasta and sprinkle with Emmental.",
    ],
  },
  "pates-thon-tomate": {
    slug: "tuna-tomato-pasta",
    name: "Tuna & tomato pasta",
    description: "High in protein, quick, made with store-cupboard staples.",
    steps: [
      "Cook the pasta in salted water.",
      "Fry the sliced onion in the oil, add the tomatoes and let reduce for 8 minutes.",
      "Off the heat, add the flaked tuna and mix with the pasta.",
    ],
  },
  "pates-lardons-creme": {
    slug: "creamy-bacon-pasta",
    name: "Creamy bacon pasta",
    description: "The classic student comfort food, in a lighter version.",
    steps: [
      "Cook the pasta in salted water.",
      "Brown the lardons and sliced onion in a dry pan for 5 minutes.",
      "Add the crème fraîche and pepper and heat for 1 minute.",
      "Mix with the pasta and the Emmental.",
    ],
  },
  "pates-pesto-courgette": {
    slug: "pesto-courgette-pasta",
    name: "Pesto & courgette pasta",
    description: "Fresh and colourful, ready in 20 minutes.",
    steps: [
      "Cook the pasta in salted water.",
      "Cut the courgette into half-moons and brown them in the oil for 6–8 minutes.",
      "Mix the drained pasta with the pesto and courgette.",
    ],
  },
  "one-pot-champignons": {
    slug: "one-pot-mushroom-pasta",
    name: "One-pot mushroom pasta",
    description: "Everything cooks in the same pan: less washing-up.",
    steps: [
      "Fry the sliced onion, garlic and mushrooms in the oil for 4 minutes.",
      "Add the pasta, the crumbled stock cube and enough water to cover (about 300 ml per portion).",
      "Cook over a medium heat, stirring, until almost all the liquid is absorbed (10–12 minutes).",
      "Off the heat, stir in the crème fraîche.",
    ],
  },
  bolognaise: {
    slug: "spaghetti-bolognese",
    name: "Spaghetti bolognese",
    description: "A generous sauce to make in a big batch.",
    steps: [
      "Fry the onion, garlic and grated carrot in the oil for 4 minutes.",
      "Add the minced beef and brown it, breaking it up.",
      "Add the chopped tomatoes and herbs, cover and simmer for 20 minutes.",
      "Cook the pasta and serve with the sauce.",
    ],
    tips: "The sauce keeps for 3 days in the fridge and freezes very well.",
  },
  "pates-sardines": {
    slug: "sardine-tomato-lemon-pasta",
    name: "Sardine, tomato & lemon pasta",
    description: "One tin of sardines and you have a dish rich in omega-3.",
    steps: [
      "Cook the pasta in salted water.",
      "In a pan, heat the sliced garlic with a little of the sardine oil, add the tomatoes and let reduce for 8 minutes.",
      "Add the sardines in pieces and the lemon juice, then mix with the pasta.",
    ],
  },
  "pates-epinards-creme": {
    slug: "creamy-spinach-pasta",
    name: "Creamy spinach pasta",
    description: "Frozen vegetables for a green, creamy dish.",
    steps: [
      "Cook the pasta in salted water.",
      "Thaw the spinach in a pan (or 4 minutes in the microwave) with the sliced garlic.",
      "Add the crème fraîche and Emmental, then mix with the pasta.",
    ],
  },
  "gratin-pates-jambon": {
    slug: "ham-pasta-bake",
    name: "Ham pasta bake",
    description: "Golden and melting, ideal for finishing a packet of pasta.",
    steps: [
      "Preheat the oven to 200 °C (air fryer: 180 °C).",
      "Cook the pasta for 2 minutes less than the packet says and drain.",
      "Mix with the ham in pieces, the crème fraîche and the milk, then pour into a dish.",
      "Sprinkle with Emmental and bake for 15 minutes (10 minutes in an air fryer).",
    ],
  },

  // ─────────── Pulses, rice & curries ───────────
  "dahl-lentilles": {
    slug: "red-lentil-coconut-dahl",
    name: "Red lentil & coconut dahl",
    description: "The cheapest and most filling plant-based dish on the list.",
    steps: [
      "Rinse the lentils. Start cooking the rice.",
      "Fry the sliced onion and garlic in the oil with the curry powder for 2 minutes.",
      "Add the lentils, tomatoes, coconut milk and 150 ml of water per portion.",
      "Simmer for 15–20 minutes, stirring, until the lentils are soft. Serve with the rice.",
    ],
    tips: "Even better reheated the next day.",
  },
  "chili-sin-carne": {
    slug: "chilli-sin-carne",
    name: "Chilli sin carne",
    description: "Kidney beans, sweetcorn and spices: a plant-based chilli to share.",
    steps: [
      "Start cooking the rice.",
      "Fry the onion and diced pepper in the oil with the spices for 5 minutes.",
      "Add the tomatoes and the drained kidney beans and sweetcorn.",
      "Simmer for 20 minutes and serve with the rice.",
    ],
  },
  "chili-con-carne": {
    slug: "chilli-con-carne",
    name: "Chilli con carne",
    description: "The great classic to cook once for several meals.",
    steps: [
      "Start cooking the rice.",
      "Fry the onion in the oil, add the minced beef and brown it with the spices.",
      "Add the tomatoes and the drained kidney beans.",
      "Simmer for 25 minutes over a low heat and serve with the rice.",
    ],
  },
  "riz-cantonais": {
    slug: "egg-fried-rice-with-ham",
    name: "Egg fried rice with ham & peas",
    description: "Perfect for using up leftover rice from the day before.",
    steps: [
      "Cook the rice (or use leftover cold rice, even better).",
      "Make a thin omelette in a little oil, then cut it into strips.",
      "Stir-fry the onion, peas and diced ham for 4 minutes.",
      "Add the rice and soy sauce, stir-fry for 3 minutes, then add the omelette.",
    ],
  },
  "riz-saute-legumes": {
    slug: "vegetable-egg-fried-rice",
    name: "Vegetable & egg fried rice",
    description: "A bag of frozen veg, an egg and rice: dinner is ready.",
    steps: [
      "Cook the rice.",
      "Stir-fry the frozen vegetables in the oil for 6–8 minutes.",
      "Push the vegetables to one side, crack in the egg and scramble it.",
      "Add the rice and soy sauce and stir for 2 minutes.",
    ],
  },
  "curry-pois-chiches": {
    slug: "chickpea-spinach-curry",
    name: "Chickpea & spinach curry",
    description: "Mild, creamy and 100% plant-based.",
    steps: [
      "Start cooking the rice.",
      "Fry the onion in the oil with the curry powder for 3 minutes.",
      "Add the tomatoes, coconut milk, spinach and drained chickpeas.",
      "Simmer for 15 minutes and serve with the rice.",
    ],
  },
  "curry-poulet-coco": {
    slug: "coconut-chicken-curry",
    name: "Coconut chicken curry",
    description: "A mild, quick curry with rice.",
    steps: [
      "Start cooking the rice.",
      "Brown the diced chicken and the onion in the oil for 5 minutes.",
      "Add the curry powder, tomatoes and coconut milk and simmer for 10 minutes.",
      "Serve with the rice.",
    ],
  },
  "salade-riz-thon": {
    slug: "rice-tuna-sweetcorn-salad",
    name: "Rice, tuna & sweetcorn salad",
    description: "The ideal lunchbox: keeps for 2 days in the fridge.",
    steps: [
      "Cook the rice, rinse it under cold water and drain.",
      "Make a dressing with the oil, mustard, salt and a splash of water.",
      "Mix the rice, flaked tuna, sweetcorn and diced tomatoes with the dressing.",
    ],
  },
  "salade-lentilles": {
    slug: "lentil-salad-with-boiled-egg",
    name: "Lentil salad with boiled egg",
    description: "Complete and cheap, can be made ahead.",
    steps: [
      "Cook the lentils for 20–25 minutes in unsalted water, then drain.",
      "Boil the egg for 10 minutes, cool it and peel it.",
      "Mix the lentils with the grated carrot, sliced onion and a mustard and oil dressing.",
      "Add the boiled egg cut into quarters.",
    ],
  },
  taboule: {
    slug: "chickpea-tabbouleh",
    name: "Chickpea tabbouleh",
    description: "Fresh, vegan and ideal for a lunchbox.",
    steps: [
      "Put the couscous in a bowl, cover with the same volume of boiling salted water (kettle, pan or microwave) and leave to swell for 5 minutes.",
      "Fluff it up with a fork, adding the oil and lemon juice.",
      "Add the tomatoes, cucumber and onion cut into small cubes, and the drained chickpeas. Keep in the fridge.",
    ],
  },
  "couscous-poulet": {
    slug: "quick-chicken-vegetable-couscous",
    name: "Quick chicken & vegetable couscous",
    description: "All the flavours of couscous, in 30 minutes.",
    steps: [
      "Brown the diced chicken in the oil with the cumin.",
      "Add the carrots and courgettes in pieces, the chickpeas, the stock and 250 ml of water per portion. Simmer for 15 minutes.",
      "Prepare the couscous with an equal volume of boiling water and leave to swell for 5 minutes.",
      "Serve the couscous with the broth poured over, with the vegetables and chicken.",
    ],
  },
  "ratatouille-semoule": {
    slug: "quick-ratatouille-couscous",
    name: "Quick ratatouille with couscous",
    description: "Summer vegetables, the express way.",
    steps: [
      "Fry the onion and garlic in the oil, then add the diced courgette and pepper.",
      "After 5 minutes, add the tomatoes, chickpeas and herbs. Simmer for 20 minutes.",
      "Prepare the couscous with an equal volume of boiling salted water and serve with the ratatouille.",
    ],
  },
  "risotto-champignons": {
    slug: "mushroom-risotto",
    name: "Mushroom risotto",
    description: "Creamy without cream, made with long-grain rice.",
    steps: [
      "Dissolve the stock cube in 300 ml of hot water per portion.",
      "Fry the sliced onion and mushrooms in the oil, add the rice and toast it for 2 minutes.",
      "Add the stock one ladle at a time, stirring, each time the previous one has been absorbed (18–20 minutes).",
      "Off the heat, stir in the Emmental.",
    ],
  },
  "lentilles-lardons": {
    slug: "lentils-with-bacon-and-carrots",
    name: "Lentils with bacon & carrots",
    description: "A French bistro-style stew on a small budget.",
    steps: [
      "Brown the lardons and onion in a saucepan.",
      "Add the sliced carrots, the rinsed lentils, the stock and 3 times their volume of water.",
      "Simmer for 25–30 minutes until the lentils are tender.",
    ],
  },

  // ─────────── Eggs, potatoes & oven ───────────
  "tortilla-espagnole": {
    slug: "spanish-tortilla",
    name: "Spanish tortilla",
    description: "A thick potato omelette, hot or cold.",
    steps: [
      "Cut the potatoes into thin slices and the onion into strips.",
      "Cook them in the oil over a medium heat for 15–20 minutes, covered, stirring.",
      "Beat the eggs with the salt, add the potatoes and return everything to the pan.",
      "Cook for 5 minutes over a low heat, flip using a plate and cook for 3 more minutes.",
    ],
  },
  "omelette-champignons": {
    slug: "mushroom-cheese-omelette",
    name: "Mushroom & cheese omelette",
    description: "The express dinner when the fridge is almost empty.",
    steps: [
      "Fry the sliced mushrooms in the butter for 5 minutes.",
      "Beat the eggs with the salt, pour over the mushrooms and cook over a low heat. Microwave: 1 min 30 in a buttered bowl, stirring halfway.",
      "Sprinkle with Emmental, fold the omelette and serve with the bread.",
    ],
  },
  shakshuka: {
    slug: "shakshuka-eggs-in-tomato-sauce",
    name: "Shakshuka (eggs in tomato sauce)",
    description: "Eggs poached in a spicy tomato and pepper sauce.",
    steps: [
      "Fry the onion and sliced pepper in the oil with the spices for 6 minutes.",
      "Add the tomatoes and let reduce for 8 minutes.",
      "Make small wells, crack the eggs into them, cover and cook for 5–6 minutes.",
      "Serve with bread to mop up the sauce.",
    ],
  },
  "poulet-pdt-four": {
    slug: "roast-chicken-and-potatoes",
    name: "Roast chicken & potatoes",
    description: "The Sunday lunch, without breaking the bank.",
    steps: [
      "Preheat the oven to 200 °C (air fryer: 190 °C).",
      "Cut the potatoes into wedges and toss them with the oil, herbs, paprika and salt.",
      "Arrange the chicken and potatoes on a baking tray.",
      "Roast for 40–45 minutes (25–30 minutes in an air fryer), turning halfway.",
    ],
  },
  "gratin-dauphinois": {
    slug: "easy-gratin-dauphinois",
    name: "Easy gratin dauphinois",
    description: "Soft and golden, with only 5 ingredients.",
    steps: [
      "Preheat the oven to 180 °C.",
      "Peel the potatoes and cut them into thin slices.",
      "Pre-cook them for 10 minutes in the milk with the garlic and salt over a low heat.",
      "Pour into a dish with the crème fraîche, sprinkle with Emmental and bake for 40 minutes.",
    ],
  },
  "hachis-parmentier": {
    slug: "french-cottage-pie",
    name: "French cottage pie (hachis parmentier)",
    description: "Homemade mash and minced beef: a family dish to make ahead.",
    steps: [
      "Boil the peeled potatoes for 20 minutes in salted water, then mash them with the milk and butter.",
      "Fry the onion and minced beef for 6 minutes.",
      "In a dish, spread the beef, then the mash, and sprinkle with Emmental.",
      "Grill for 20 minutes at 200 °C (15 minutes in an air fryer).",
    ],
  },
  "poelee-pdt-lardons": {
    slug: "fried-potatoes-with-bacon",
    name: "Fried potatoes with bacon",
    description: "Crispy, with only 4 ingredients.",
    steps: [
      "Cut the potatoes into small cubes.",
      "Cook them in the oil over a medium heat, covered, for 15 minutes, stirring.",
      "Add the lardons and sliced onion and cook for 10 more minutes, uncovered, until golden.",
    ],
  },
  "pdt-garnie-thon": {
    slug: "microwave-jacket-potato-tuna",
    name: "Microwave jacket potato with tuna",
    description: "Cooked in 8 minutes in the microwave, filled with tuna and fromage blanc.",
    steps: [
      "Wash the potato and prick it several times with a fork.",
      "Cook it for 7–9 minutes in the microwave, turning halfway (or 45 minutes in the oven at 200 °C).",
      "Mix the tuna, fromage blanc, sweetcorn, salt and pepper.",
      "Cut the potato open and fill it.",
    ],
  },
  "veloute-carottes": {
    slug: "carrot-potato-soup",
    name: "Carrot & potato soup",
    description: "A mild, cheap soup that freezes very well.",
    steps: [
      "Peel and cut the carrots, potatoes and onion into pieces.",
      "Cover with water, add the stock and cook for 20 minutes.",
      "Mash finely with a potato masher or blend if you have a blender, then add the crème fraîche.",
      "Serve with slices of bread sprinkled with Emmental.",
    ],
  },
  "soupe-lentilles": {
    slug: "red-lentil-carrot-soup",
    name: "Red lentil & carrot soup",
    description: "A high-protein soup that's a meal in itself, ready in 30 minutes.",
    steps: [
      "Fry the onion in the oil with the cumin.",
      "Add the sliced carrots, rinsed lentils, stock and 350 ml of water per portion.",
      "Cook for 20 minutes: the lentils break down on their own.",
      "Add the coconut milk, mash or blend, and serve with bread.",
    ],
  },
  "quiche-sans-pate": {
    slug: "crustless-bacon-quiche",
    name: "Crustless bacon quiche",
    description: "All the flavour of quiche lorraine, with no pastry to roll.",
    steps: [
      "Preheat the oven to 180 °C (air fryer: 170 °C).",
      "Whisk the eggs with the flour, then the milk.",
      "Add the lardons and Emmental, season with pepper and pour into an oiled dish.",
      "Bake for 30 minutes (20–25 minutes in an air fryer).",
    ],
  },
  "pizza-tortilla": {
    slug: "ham-mushroom-tortilla-pizza",
    name: "Ham & mushroom tortilla pizza",
    description: "A tortilla as the base: a crispy pizza in 15 minutes.",
    steps: [
      "Preheat the oven to 220 °C (air fryer: 200 °C).",
      "Spread the tomato purée, thinned with a little water, over the tortillas.",
      "Top with ham, sliced mushrooms and mozzarella, and sprinkle with herbs.",
      "Bake for 8–10 minutes (6 minutes in an air fryer).",
    ],
  },
  "pizza-tortilla-vege": {
    slug: "vegetarian-tortilla-pizza",
    name: "Vegetarian tortilla pizza",
    description: "Tomato, pepper, mushrooms and mozzarella.",
    steps: [
      "Preheat the oven to 220 °C (air fryer: 200 °C).",
      "Spread the tomato purée, thinned with a little water, over the tortillas.",
      "Top with sliced pepper, mushrooms and mozzarella.",
      "Bake for 8–10 minutes (6 minutes in an air fryer).",
    ],
  },
  "poisson-four-riz": {
    slug: "lemon-white-fish-with-rice",
    name: "Lemon white fish with rice",
    description: "Light and simple, made with frozen fish.",
    steps: [
      "Start cooking the rice and green beans (boiled or steamed).",
      "Place the fish in a dish, drizzle with oil and lemon juice, and sprinkle with herbs and salt.",
      "Bake for 15–18 minutes at 200 °C (12 minutes in an air fryer), or cook for 6 minutes on each side in a covered pan.",
    ],
  },
  "legumes-rotis-pois-chiches": {
    slug: "roasted-vegetables-chickpeas",
    name: "Roasted vegetables & chickpeas",
    description: "One tray, some spices, and the oven does the work.",
    steps: [
      "Preheat the oven to 200 °C (air fryer: 190 °C).",
      "Cut the potatoes and carrots into sticks and add the drained chickpeas.",
      "Toss with the oil, spices and salt and spread on a baking tray.",
      "Roast for 30 minutes (20 minutes in an air fryer), stirring halfway.",
    ],
  },
  "tofu-croustillant": {
    slug: "crispy-tofu-rice-green-beans",
    name: "Crispy tofu, rice & green beans",
    description: "Golden tofu from the air fryer or oven, with soy sauce.",
    steps: [
      "Drain the tofu, press it in kitchen paper and cut it into cubes.",
      "Toss it with the soy sauce and oil, then the flour.",
      "Cook for 15 minutes in an air fryer at 200 °C (25 minutes in the oven at 210 °C), shaking halfway.",
      "Meanwhile, cook the rice and green beans.",
    ],
  },
  "croque-monsieur": {
    slug: "croque-monsieur",
    name: "Croque-monsieur (ham & cheese toastie)",
    description: "Golden in the oven, air fryer or pan.",
    steps: [
      "Butter the outside of the slices of bread.",
      "Fill with ham and Emmental and close.",
      "Cook for 10 minutes in the oven at 200 °C, 6 minutes in an air fryer, or 3 minutes on each side in a pan.",
      "Serve with the tomato as a salad.",
    ],
  },
  "croque-vege": {
    slug: "tomato-mozzarella-toastie",
    name: "Tomato & mozzarella toastie",
    description: "The melting vegetarian version of the croque.",
    steps: [
      "Butter the outside of the slices of bread.",
      "Fill with slices of tomato and mozzarella, sprinkle with herbs and close.",
      "Cook for 10 minutes in the oven at 200 °C, 6 minutes in an air fryer, or 3 minutes on each side in a pan.",
    ],
  },

  // ─────────── Noodles, wraps & no-cook ───────────
  "wok-nouilles-poulet": {
    slug: "chicken-noodle-stir-fry",
    name: "Chicken noodle stir-fry",
    description: "Stir-fried noodles, vegetables and chicken in 20 minutes.",
    steps: [
      "Cook the noodles according to the packet and drain.",
      "Brown the chicken strips in very hot oil for 4 minutes.",
      "Add the frozen vegetables and stir-fry for 6 minutes.",
      "Add the noodles and soy sauce and stir for 2 minutes.",
    ],
  },
  "wok-nouilles-tofu": {
    slug: "tofu-noodle-stir-fry",
    name: "Tofu noodle stir-fry",
    description: "The plant-based version of the stir-fry, just as quick.",
    steps: [
      "Cook the noodles according to the packet and drain.",
      "Brown the tofu cubes in very hot oil for 5 minutes.",
      "Add the frozen vegetables and stir-fry for 6 minutes.",
      "Add the noodles and soy sauce and stir for 2 minutes.",
    ],
  },
  "nouilles-oeuf-micro": {
    slug: "microwave-egg-noodle-bowl",
    name: "Noodle bowl with egg & vegetables",
    description: "Can be made entirely in the microwave.",
    steps: [
      "In a large bowl, cover the noodles and vegetables with boiling water (or water, then 4 minutes in the microwave).",
      "Drain, add the beaten egg and soy sauce and stir.",
      "Microwave for 1 more minute (or 2 minutes in a pan) until the egg is set.",
    ],
  },
  "wraps-poulet": {
    slug: "chicken-pepper-wraps",
    name: "Chicken & pepper wraps",
    description: "Filled wraps with a homemade yoghurt sauce.",
    steps: [
      "Stir-fry the chicken strips, pepper and onion in the oil with the paprika for 8 minutes.",
      "Mix the yoghurt with a pinch of salt to make the sauce.",
      "Fill the warmed tortillas, add the sauce and roll up.",
    ],
  },
  "burritos-vege": {
    slug: "bean-sweetcorn-burritos",
    name: "Kidney bean & sweetcorn burritos",
    description: "Vegetarian, ready in 10 minutes in the microwave.",
    steps: [
      "Roughly mash the kidney beans with the cumin.",
      "Spread over the tortillas and add the sweetcorn, diced tomato and Emmental.",
      "Roll up and heat for 1 minute in the microwave (or 2 minutes on each side in a pan).",
    ],
  },
  quesadillas: {
    slug: "ham-cheese-quesadillas",
    name: "Ham & cheese quesadillas",
    description: "Crispy from the pan, melting inside.",
    steps: [
      "On one tortilla, place the ham, diced tomato and Emmental, then cover with a second tortilla.",
      "Brown for 2–3 minutes on each side in a dry pan (or 6 minutes in the oven / air fryer at 200 °C).",
      "Cut into quarters.",
    ],
  },
  "salade-pois-chiches-thon": {
    slug: "chickpea-tuna-salad",
    name: "Chickpea & tuna salad",
    description: "No cooking: everything comes from tins and raw vegetables.",
    steps: [
      "Rinse and drain the chickpeas.",
      "Dice the tomato and cucumber and slice the onion very finely.",
      "Mix with the flaked tuna, oil and salt. Serve with bread.",
    ],
  },
  "salade-mexicaine": {
    slug: "mexican-bean-sweetcorn-salad",
    name: "Mexican bean & sweetcorn salad",
    description: "100% plant-based and no-cook.",
    steps: [
      "Rinse and drain the kidney beans and sweetcorn.",
      "Dice the tomato and pepper and slice the onion finely.",
      "Season with the oil, cumin and salt. Serve with bread.",
    ],
  },
  "wrap-froid-thon": {
    slug: "cold-tuna-wrap",
    name: "Cold tuna & salad wrap",
    description: "The take-away lunch, with no cooking at all.",
    steps: [
      "Mix the flaked tuna with the fromage blanc.",
      "Spread over the tortillas and add tomato, cucumber and sweetcorn.",
      "Roll up tightly and cut in half.",
    ],
  },
  "sandwich-jambon": {
    slug: "ham-cheese-salad-sandwich",
    name: "Ham, Emmental & salad sandwich",
    description: "A homemade sandwich, half the price of a shop-bought one.",
    steps: ["Butter the bread.", "Fill with ham, Emmental and slices of tomato.", "Serve with an apple."],
  },
  "tartines-sardines": {
    slug: "sardines-on-toast",
    name: "Sardines on toast with salad",
    description: "Rich in omega-3, ready in 5 minutes.",
    steps: [
      "Mash the drained sardines with a fork with the lemon juice.",
      "Spread on the bread.",
      "Serve with the tomato and cucumber as a salad.",
    ],
  },
  crepes: {
    slug: "homemade-crepes",
    name: "Homemade crêpes",
    description: "The batter takes 5 minutes and keeps for 2 days in the fridge.",
    steps: [
      "Whisk the flour, egg, sugar and half the milk, then add the rest of the milk a little at a time.",
      "Heat a lightly buttered frying pan and pour in a small ladle of batter, tilting the pan.",
      "Cook for 1 minute on each side and spread with jam.",
    ],
    tips: "Double the quantities: the batter keeps for 2 days in a sealed bottle in the fridge.",
  },
  "cordon-bleu-pates": {
    slug: "cordon-bleu-with-macaroni",
    name: "Cordon bleu & macaroni",
    description: "The school-canteen classic, ready in 15 minutes.",
    steps: [
      "Cook the pasta for 9 to 10 minutes in boiling salted water.",
      "Meanwhile, brown the cordon bleu in the oil for 4 to 5 minutes on each side.",
      "Drain the pasta, stir in the butter and serve with the cordon bleu.",
    ],
  },
  "cordon-bleu-puree": {
    slug: "cordon-bleu-with-mash",
    name: "Cordon bleu & homemade mash",
    description: "Crispy outside, with buttery mash on the side.",
    steps: [
      "Peel the potatoes, cut them into chunks and boil them in salted water for 20 minutes.",
      "Drain and mash them with the warm milk and the butter.",
      "Brown the cordon bleu in the oil for 4 to 5 minutes on each side and serve with the mash.",
    ],
  },
  "cordon-bleu-haricots": {
    slug: "cordon-bleu-with-green-beans",
    name: "Cordon bleu & green beans",
    description: "The lighter version, with vegetables instead of pasta.",
    steps: [
      "Boil the green beans in salted water for 10 minutes (or microwave for 6 minutes with a splash of water).",
      "Brown the cordon bleu in the oil for 4 to 5 minutes on each side.",
      "Toss the beans in the butter and chopped garlic for 2 minutes, then serve.",
    ],
  },
  "nuggets-frites": {
    slug: "nuggets-and-chips",
    name: "Nuggets & chips",
    description: "A treat without a deep fryer: in the oven, air fryer or frying pan.",
    steps: [
      "Preheat the oven to 220 °C and spread the chips on a baking tray (or fry them in the oil for 15 minutes, stirring often).",
      "After 10 minutes, add the nuggets and cook for another 12 to 15 minutes, turning halfway (15 minutes at 200 °C in an air fryer; 8 minutes in a frying pan).",
      "Serve with the cucumber, sliced.",
    ],
  },
  "steak-frites": {
    slug: "burger-patty-and-chips",
    name: "Beef patty & chips",
    description: "Bistro food at home, without a deep fryer.",
    steps: [
      "Bake the chips for 20 to 25 minutes at 220 °C (15 minutes at 200 °C in an air fryer, or 15 minutes in a frying pan with the oil, stirring).",
      "Cook the beef patty for 8 to 10 minutes in the oven or air fryer, or 3 minutes on each side in a pan if you have a hob.",
      "Serve with the tomato as a salad.",
    ],
  },
  "steak-pates-tomate": {
    slug: "beef-patty-pasta-tomato-sauce",
    name: "Beef patty, pasta & tomato sauce",
    description: "Simple, filling and ready in 20 minutes.",
    steps: [
      "Cook the pasta in boiling salted water.",
      "Soften the sliced onion for 3 minutes, add the chopped tomatoes and herbs, and simmer for 8 minutes.",
      "Cook the patty for 3 minutes on each side in another pan and serve with the pasta and sauce.",
    ],
  },
  "burger-frites": {
    slug: "homemade-burger-and-chips",
    name: "Homemade burger & chips",
    description: "Simpler and cheaper than a fast-food meal.",
    steps: [
      "Bake the chips for 20 to 25 minutes at 220 °C (15 minutes in an air fryer, or 15 minutes in a frying pan with the oil).",
      "Cook the patty for 8 to 10 minutes in the oven or air fryer (3 minutes on each side in a pan), adding the cheese on top for the last minute.",
      "Toast the bun for 2 minutes, then build the burger with mustard, sliced tomato and onion.",
    ],
  },
  "saucisses-lentilles": {
    slug: "sausages-and-lentils",
    name: "Sausages & lentils",
    description: "An everyday stew that tastes even better the next day.",
    steps: [
      "Soften the onion and sliced carrots for 3 minutes in a saucepan.",
      "Add the lentils, the crumbled stock cube and 3 times their volume of water, then simmer for 25 minutes.",
      "Add the sausages, cut into chunks, for the last 5 minutes to heat them through.",
    ],
  },
  "saucisses-puree": {
    slug: "sausages-and-mash",
    name: "Sausages & mash",
    description: "The comforting combo everyone likes.",
    steps: [
      "Peel the potatoes, cut them into chunks and boil them in salted water for 20 minutes.",
      "Heat the sausages for 5 minutes in barely simmering water (do not boil) or brown them in a pan.",
      "Mash the potatoes with the warm milk and the butter, then serve with the sausages.",
    ],
  },
  carbonara: {
    slug: "pasta-carbonara",
    name: "Pasta carbonara",
    description: "No cream: the egg makes the sauce, in 15 minutes.",
    steps: [
      "Cook the pasta in boiling salted water and keep a small ladle of the cooking water.",
      "Brown the bacon lardons in a dry pan for 5 minutes. Beat the egg with the cheese and pepper.",
      "Off the heat, toss the drained pasta with the lardons, beaten egg and a little cooking water until creamy.",
    ],
  },
  "pates-chorizo": {
    slug: "chorizo-and-pepper-pasta",
    name: "Chorizo & pepper pasta",
    description: "A little chorizo flavours the whole dish.",
    steps: [
      "Cook the pasta in boiling salted water.",
      "Fry the diced chorizo, onion and pepper strips for 5 minutes.",
      "Add the chopped tomatoes, simmer for 5 minutes and toss with the drained pasta.",
    ],
  },
  "gnocchi-tomate-mozza": {
    slug: "baked-gnocchi-tomato-mozzarella",
    name: "Baked gnocchi with tomato & mozzarella",
    description: "Melting and golden, with no need to boil the gnocchi first.",
    steps: [
      "Preheat the oven to 200 °C.",
      "Mix the uncooked gnocchi with the chopped tomatoes, herbs and salt in a dish.",
      "Top with torn mozzarella and bake for 20 minutes (15 minutes in an air fryer).",
    ],
  },
  "gnocchi-lardons": {
    slug: "pan-fried-gnocchi-bacon-cream",
    name: "Pan-fried gnocchi with bacon & cream",
    description: "Crispy from the pan, ready in 15 minutes.",
    steps: [
      "Fry the gnocchi straight from the pack for 6 to 8 minutes, stirring often, until golden.",
      "Add the lardons and sliced onion and cook for another 4 minutes.",
      "Pour in the cream, add pepper, let it thicken for 1 minute and serve.",
    ],
  },
  "poisson-pane-riz": {
    slug: "fish-fingers-rice-and-peas",
    name: "Fish fingers, rice & peas",
    description: "The fish even fussy eaters will eat.",
    steps: [
      "Boil the rice in salted water for 12 minutes, adding the peas for the last 5 minutes.",
      "Fry the fish fingers in the oil for 4 minutes on each side (or bake for 15 minutes at 220 °C).",
      "Drain the rice and peas, stir in the butter and serve with a lemon wedge.",
    ],
  },
  "quiche-lorraine": {
    slug: "quiche-lorraine",
    name: "Quiche lorraine",
    description: "The real thing, with pastry: one quiche makes 4 portions.",
    steps: [
      "Preheat the oven to 200 °C and unroll the pastry into a tin, keeping its paper.",
      "Scatter over the lardons and cheese, then pour in the eggs beaten with the milk and cream.",
      "Bake for 30 to 35 minutes until golden (25 minutes at 170 °C in an air fryer).",
    ],
  },
  "tarte-tomate": {
    slug: "tomato-mustard-tart",
    name: "Tomato & mustard tart",
    description: "A vegetarian summer tart with 4 ingredients.",
    steps: [
      "Preheat the oven to 200 °C and unroll the pastry into a tin.",
      "Spread the mustard over the base, sprinkle with cheese and cover with sliced tomatoes.",
      "Add the herbs and bake for 30 minutes (25 minutes in an air fryer).",
    ],
  },
  lasagnes: {
    slug: "lasagne-bolognese",
    name: "Lasagne bolognese",
    description: "The big family dish, made on Sunday for the week ahead.",
    steps: [
      "Fry the onion and mince for 6 minutes, add the chopped tomatoes and simmer for 15 minutes.",
      "For the white sauce, melt the butter, stir in the flour, then whisk in the milk until it thickens.",
      "In a dish, layer lasagne sheets, bolognese and white sauce, finishing with white sauce and cheese.",
      "Bake for 35 minutes at 180 °C.",
    ],
    tips: "Portions freeze very well: make a big dish and keep some for busy evenings.",
  },
  "couscous-merguez": {
    slug: "quick-merguez-couscous",
    name: "Quick merguez couscous",
    description: "All the flavour of couscous in 25 minutes.",
    steps: [
      "Fry the merguez for 10 minutes, turning them.",
      "In a saucepan, cook the frozen vegetables and chickpeas for 10 minutes with the stock cube, cumin and a glass of water.",
      "Pour the same volume of boiling water over the couscous, cover for 5 minutes, fluff it up and serve with the vegetables and merguez.",
    ],
  },
  "poulet-creme-champignons": {
    slug: "creamy-chicken-mushrooms-rice",
    name: "Creamy chicken, mushrooms & rice",
    description: "A Sunday dish, weeknight-style.",
    steps: [
      "Boil the rice in salted water for 12 minutes.",
      "Brown the diced chicken in the oil for 5 minutes, add the sliced onion and mushrooms and cook for 5 more minutes.",
      "Pour in the cream, simmer for 3 minutes and serve with the rice.",
    ],
  },
  "coquillettes-jambon": {
    slug: "macaroni-ham-and-cheese",
    name: "Macaroni with ham & cheese",
    description: "Quick comfort food: 4 ingredients, 12 minutes.",
    steps: [
      "Cook the pasta in boiling salted water for 9 to 10 minutes.",
      "Dice the ham.",
      "Drain the pasta and immediately stir in the butter, ham and cheese so it melts.",
    ],
  },
  "puree-jambon": {
    slug: "homemade-mash-and-ham",
    name: "Homemade mash & ham",
    description: "Gentle comfort food, even in the microwave.",
    steps: [
      "Peel and chop the potatoes, then boil them in salted water for 20 minutes (or microwave, covered, with a splash of water for 10 minutes).",
      "Mash with the warm milk and the butter, and stir in the cheese if you have some.",
      "Serve with the ham.",
    ],
  },
};

export const CATEGORY_LABELS_EN: Record<Ingredient["category"], string> = {
  "fruits-legumes": "Fruit & vegetables",
  feculents: "Pasta, rice & grains",
  proteines: "Meat, fish & eggs",
  "produits-laitiers": "Dairy",
  conserves: "Tins & jars",
  surgeles: "Frozen",
  boulangerie: "Bakery",
  epicerie: "Groceries",
  condiments: "Condiments & spices",
};

export const SLOT_LABELS_EN: Record<MealSlot, string> = {
  "petit-dejeuner": "Breakfast",
  dejeuner: "Lunch",
  diner: "Dinner",
};

export const DIFFICULTY_LABELS_EN: Record<1 | 2 | 3, string> = { 1: "Easy", 2: "Medium", 3: "Harder" };

export const EQUIPMENT_LABELS_EN: Record<Equipment, string> = {
  plaques: "Hob",
  four: "Oven",
  "micro-ondes": "Microwave",
  "air-fryer": "Air fryer",
};

export const DIET_LABELS_EN: Record<Diet, string> = {
  omnivore: "Eats everything",
  "sans-porc": "No pork",
  pescetarien: "Pescatarian",
  vegetarien: "Vegetarian",
  vegan: "Vegan",
};

export const ALLERGEN_LABELS_EN: Record<Allergen, string> = {
  gluten: "Gluten",
  lactose: "Lactose",
  oeuf: "Egg",
  arachide: "Peanut",
  "fruits-a-coque": "Tree nuts",
  soja: "Soya",
  poisson: "Fish",
  sesame: "Sesame",
  moutarde: "Mustard",
  celeri: "Celery",
};

export const DAY_NAMES_EN = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const DAY_SHORT_EN_FULL = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
