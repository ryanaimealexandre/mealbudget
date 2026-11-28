import { getMenuPage, type MenuPage, type MenuPageGroup } from "./menu-pages";

/**
 * English meal-plan pages. Each one mirrors a French page (`frSlug`): same engine
 * input and seed, so the menu, shopping list and prices are identical; only the
 * text is written in English. Audience: English speakers living in France / Europe.
 */
export type MenuPageEn = {
  slug: string;
  frSlug: string;
  navLabel: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  angle: string;
  tips: { title: string; body: string }[];
};

export const MENU_GROUP_LABELS_EN: Record<MenuPageGroup, string> = {
  budget: "By budget (1 person)",
  foyer: "For 2, 3 or 4 people",
  regime: "Diets & allergies",
  cuisine: "By kitchen equipment & time",
  style: "Lunchbox & season",
};

const TIP_PACKS = {
  title: "Think in whole packs",
  body: "The total counts whole packs (a bag of pasta, a tin of tomatoes): whatever is left over is used the following week.",
};
const TIP_PANTRY = {
  title: "Tell the planner what you already have",
  body: "Add what's in your fridge and cupboards: the menu uses it first and your shopping list gets shorter.",
};
const TIP_SWAP = {
  title: "Swap what you don't like",
  body: "Any meal can be swapped for a cheaper, quicker or simpler option, with the new total recalculated instantly.",
};

export const MENU_PAGES_EN: MenuPageEn[] = [
  {
    slug: "meal-plan-20-euros-a-week-lunch-and-dinner",
    frSlug: "menu-20-euros-semaine-midi-et-soir",
    navLabel: "€20 · lunch & dinner",
    h1: "€20 weekly meal plan: lunch and dinner for 1 person",
    metaTitle: "€20 a week meal plan (lunch & dinner) + shopping list",
    metaDescription:
      "A full 14-meal plan for €20 a week: lunches and dinners, simple recipes and a shopping list with indicative prices for France.",
    angle:
      "€20 a week is a tight budget for many students and young workers in France. Focusing on lunch and dinner, it's doable without eating the same thing every day: the plan below reuses the same basic products across several recipes so you never buy anything twice.",
    tips: [{ title: "Lean on pulses", body: "Lentils, chickpeas and beans provide protein for a few cents per portion." }, TIP_PACKS, TIP_PANTRY],
  },
  {
    slug: "meal-plan-25-euros-a-week-1-person",
    frSlug: "menu-25-euros-semaine-1-personne",
    navLabel: "€25 · 1 person",
    h1: "€25 weekly meal plan for 1 person (3 meals a day)",
    metaTitle: "€25 a week meal plan for 1 person + shopping list",
    metaDescription:
      "21 meals for €25: breakfast, lunch and dinner for 7 days with just a hob and a microwave (no oven). Recipes and shopping list.",
    angle:
      "This is MealBudget's reference budget: €25 to eat three times a day for a week, with just a hob and a microwave, so no oven. Ideal for a student room or a small studio flat.",
    tips: [{ title: "Repeat your breakfast", body: "Keeping the same breakfast for several days lets you buy large packs, which are cheaper." }, TIP_PACKS, TIP_SWAP],
  },
  {
    slug: "meal-plan-30-euros-a-week-1-person",
    frSlug: "menu-30-euros-semaine-1-personne",
    navLabel: "€30 · 1 person",
    h1: "€30 weekly meal plan for 1 person",
    metaTitle: "€30 a week meal plan for 1 person: 21 meals",
    metaDescription:
      "A balanced €30 weekly meal plan: 21 simple meals, more variety and a shopping list by aisle with indicative prices.",
    angle:
      "With €30 a week you keep a good margin: the plan stays cheap and leaves room for a piece of fruit, a dessert or a treat. The planner doesn't try to spend your whole budget, it looks for the smartest basket.",
    tips: [{ title: "Keep a margin", body: "The difference from your budget can go on seasonal fruit or building up a small cupboard stock." }, TIP_PANTRY, TIP_SWAP],
  },
  {
    slug: "meal-plan-40-euros-a-week-1-person-with-oven",
    frSlug: "menu-40-euros-semaine-1-personne",
    navLabel: "€40 · 1 person, with oven",
    h1: "€40 weekly meal plan for 1 person, with an oven",
    metaTitle: "€40 a week meal plan for 1 person (with oven)",
    metaDescription:
      "A 21-meal plan for €40 max with an oven and up to 45 minutes of cooking: bakes, roasts and a shopping list.",
    angle:
      "With €40 and an oven, the choice widens: bakes, roasts, quiches. This plan allows up to 45 minutes per meal. The basket stays well below the budget: the difference is money saved.",
    tips: [{ title: "Use the oven to cook twice", body: "A bake or a roast can be made for two meals: one for tonight, one for tomorrow." }, TIP_PACKS, TIP_SWAP],
  },
  {
    slug: "meal-plan-30-euros-a-week-2-people-lunch-and-dinner",
    frSlug: "menu-30-euros-semaine-2-personnes-midi-et-soir",
    navLabel: "€30 · 2 people, lunch & dinner",
    h1: "€30 weekly meal plan for 2 people (lunch and dinner)",
    metaTitle: "Cheap meal plan for 2: €30 a week, lunch & dinner",
    metaDescription:
      "14 meals for two people for €30: budget lunches and dinners, simple recipes and a shopping list by aisle.",
    angle:
      "For a couple or flatmates, cooking for two costs less per person: packs are used up better and there are fewer leftovers. This plan covers lunch and dinner for two.",
    tips: [{ title: "Cook together, pay less", body: "For two, a bag of pasta or a tin of tomatoes gets finished faster: less waste." }, TIP_PACKS, TIP_SWAP],
  },
  {
    slug: "meal-plan-35-euros-a-week-2-people",
    frSlug: "menu-35-euros-semaine-2-personnes",
    navLabel: "€35 · 2 people",
    h1: "€35 weekly meal plan for 2 people",
    metaTitle: "€35 a week meal plan for 2 people + shopping list",
    metaDescription:
      "42 portions for two over 7 days for €35: breakfasts, lunches and dinners, simple recipes and a shopping list.",
    angle:
      "Three meals a day for two people for €35, i.e. less than €2.50 per person per day with our indicative prices. The plan favours recipes that share ingredients.",
    tips: [{ title: "Share breakfast", body: "The same breakfast for both of you means buying oats, milk or bread in large packs." }, TIP_PACKS, TIP_PANTRY],
  },
  {
    slug: "meal-plan-40-euros-a-week-2-people",
    frSlug: "menu-40-euros-semaine-2-personnes",
    navLabel: "€40 · 2 people",
    h1: "€40 weekly meal plan for 2 people",
    metaTitle: "€40 a week meal plan for 2: 3 meals a day",
    metaDescription:
      "A meal plan for two at €40 a week: 21 meals each, hot dishes, easy recipes and a shopping list with indicative prices.",
    angle:
      "With €40 for two, the plan gains variety while staying cheap. Each recipe is given for two portions and the shopping list is already calculated for the household.",
    tips: [TIP_PACKS, TIP_SWAP, TIP_PANTRY],
  },
  {
    slug: "meal-plan-50-euros-a-week-2-people-with-oven",
    frSlug: "menu-50-euros-semaine-2-personnes",
    navLabel: "€50 · 2 people, with oven",
    h1: "€50 weekly meal plan for 2 people, with an oven",
    metaTitle: "€50 a week meal plan for 2 people (with oven)",
    metaDescription:
      "A meal plan for two with an oven and up to 45 minutes of prep, for €50 max a week: recipes, portions and shopping list.",
    angle:
      "For two people with an oven and a bit more time, this plan adds bakes and oven dishes while staying well under €50.",
    tips: [{ title: "One oven dish, two meals", body: "Make a big oven dish on Sunday and keep some for Monday." }, TIP_PACKS, TIP_SWAP],
  },
  {
    slug: "meal-plan-50-euros-a-week-3-people",
    frSlug: "menu-50-euros-semaine-3-personnes",
    navLabel: "€50 · 3 people",
    h1: "€50 weekly meal plan for 3 people",
    metaTitle: "€50 a week meal plan for 3 people + shopping list",
    metaDescription:
      "A budget meal plan for three: 3 meals a day for 7 days for €50, simple recipes and a shopping list by aisle.",
    angle:
      "Feeding three people for a week on €50 means choosing recipes carefully: complete dishes based on grains and pulses, with ingredients shared across several meals.",
    tips: [TIP_PACKS, TIP_PANTRY, TIP_SWAP],
  },
  {
    slug: "family-meal-plan-60-euros-a-week-4-people",
    frSlug: "menu-60-euros-semaine-famille-4-personnes",
    navLabel: "€60 · family of 4",
    h1: "€60 weekly meal plan for a family of 4",
    metaTitle: "Family meal plan for 4 at €60 a week + shopping list",
    metaDescription:
      "A budget family meal plan: 3 meals a day for 4 people for €60 a week, simple recipes and a shopping list.",
    angle:
      "For a family of four, €60 a week for every meal is tight but possible with simple family dishes: pasta, rice, lentils, soups and stews that everyone enjoys.",
    tips: [{ title: "Dishes kids will eat", body: "Swap any dish that wouldn't go down well for an equally cheap alternative, in one click." }, TIP_PACKS, TIP_PANTRY],
  },
  {
    slug: "family-meal-plan-80-euros-a-week-4-people-with-oven",
    frSlug: "menu-80-euros-semaine-famille-4-personnes",
    navLabel: "€80 · family of 4, with oven",
    h1: "€80 weekly meal plan for a family of 4, with an oven",
    metaTitle: "Family meal plan for 4 at €80 a week (with oven)",
    metaDescription:
      "A family meal plan with an oven and up to 45 minutes of cooking, for €80 max a week for 4 people: recipes and shopping list.",
    angle:
      "With an oven and €80 for four, the plan can include bakes, roasts and quiches while leaving some room in the budget for the week's extras.",
    tips: [{ title: "Cook at the weekend", body: "Oven dishes can be made in large batches at the weekend and reheat easily during the week." }, TIP_PACKS, TIP_SWAP],
  },
  {
    slug: "cheap-vegetarian-meal-plan-week",
    frSlug: "menu-vegetarien-pas-cher-semaine",
    navLabel: "Vegetarian · €30",
    h1: "Cheap vegetarian meal plan for the week (€30)",
    metaTitle: "Cheap vegetarian meal plan: a week for €30",
    metaDescription:
      "A budget vegetarian meal plan of 21 meals for €30 max: pulses, eggs, vegetables, simple recipes and a shopping list.",
    angle:
      "Eating vegetarian is often cheaper: without meat or fish, protein comes from eggs, dairy and pulses, which are among the cheapest foods you can buy.",
    tips: [{ title: "Combine grains and pulses", body: "Rice and lentils, couscous and chickpeas: together they provide complete protein." }, TIP_PACKS, TIP_SWAP],
  },
  {
    slug: "vegetarian-meal-plan-for-2-people",
    frSlug: "menu-vegetarien-2-personnes",
    navLabel: "Vegetarian · 2 people",
    h1: "Vegetarian meal plan for 2 people under €45 a week",
    metaTitle: "Cheap vegetarian meal plan for 2: €45 a week",
    metaDescription:
      "A vegetarian meal plan for two, 3 meals a day for 7 days for €45 max, with recipes and a shopping list.",
    angle:
      "For a vegetarian couple, this plan covers all three meals of the day for two, with no meat or fish, and with portions and a shopping list already calculated for the household.",
    tips: [TIP_PACKS, TIP_PANTRY, TIP_SWAP],
  },
  {
    slug: "cheap-vegan-meal-plan-week",
    frSlug: "menu-vegan-pas-cher-semaine",
    navLabel: "Vegan · €30",
    h1: "Cheap vegan meal plan for the week (€30)",
    metaTitle: "Cheap vegan meal plan: a week for €30",
    metaDescription:
      "21 fully plant-based meals for €30 max: pulses, tofu, grains and vegetables, easy recipes and a shopping list.",
    angle:
      "A budget vegan plan is built on simple products: lentils, chickpeas, beans, tofu, rice, pasta and vegetables. No animal products, and a shopping list calculated to the cent.",
    tips: [{ title: "Tofu, an affordable protein", body: "Plain tofu can be stir-fried, curried or made crispy, and it stays cheap." }, TIP_PACKS, TIP_SWAP],
  },
  {
    slug: "cheap-pork-free-meal-plan",
    frSlug: "menu-sans-porc-pas-cher",
    navLabel: "Pork-free · €25",
    h1: "Cheap pork-free meal plan for the week (€25)",
    metaTitle: "Cheap pork-free meal plan: a week for €25",
    metaDescription:
      "A budget meal plan with no pork or pork products: 21 meals for €25 max, simple recipes and a shopping list.",
    angle:
      "This plan excludes pork and all pork products (bacon, ham). It stays cheap thanks to pulses, eggs and tinned fish.",
    tips: [TIP_PACKS, TIP_PANTRY, TIP_SWAP],
  },
  {
    slug: "cheap-pescatarian-meal-plan",
    frSlug: "menu-pescetarien-pas-cher",
    navLabel: "Pescatarian · €25",
    h1: "Cheap pescatarian meal plan for the week (€25)",
    metaTitle: "Cheap pescatarian meal plan: a week for €25",
    metaDescription:
      "A meat-free meal plan with fish for €25 max a week: tuna, sardines, pulses, easy recipes and a shopping list.",
    angle:
      "A pescatarian diet cuts out meat but keeps fish. Tinned tuna and sardines are very cheap sources of protein that keep for a long time in the cupboard.",
    tips: [{ title: "Tinned fish", body: "Tinned tuna and sardines keep for months and work in pasta, salads or on toast." }, TIP_PACKS, TIP_SWAP],
  },
  {
    slug: "cheap-gluten-free-meal-plan",
    frSlug: "menu-sans-gluten-pas-cher",
    navLabel: "Gluten-free · €35",
    h1: "Cheap gluten-free meal plan for the week (€35)",
    metaTitle: "Cheap gluten-free meal plan: a week for €35",
    metaDescription:
      "21 meals with no ingredients containing gluten for €35 max: rice, potatoes, pulses, recipes and a shopping list.",
    angle:
      "This plan leaves out ingredients containing gluten (wheat pasta, bread, couscous…) and relies on rice, potatoes and pulses. Always check labels: some products may contain traces.",
    tips: [
      { title: "Rice and potatoes", body: "They're the cheapest gluten-free staples and form the base of most dishes." },
      { title: "Read the labels", body: "The risk of traces varies by brand: always look for a gluten-free label if you're coeliac." },
      TIP_SWAP,
    ],
  },
  {
    slug: "cheap-lactose-free-meal-plan",
    frSlug: "menu-sans-lactose-pas-cher",
    navLabel: "Lactose-free · €30",
    h1: "Cheap lactose-free meal plan for the week (€30)",
    metaTitle: "Cheap lactose-free meal plan: a week for €30",
    metaDescription:
      "A budget meal plan with no dairy products containing lactose: 21 meals for €30 max, simple recipes and a shopping list.",
    angle:
      "This plan leaves out ingredients containing lactose (milk, cream, cheese…) while staying cheap. Always check the labels of the products you buy.",
    tips: [{ title: "Plant-based drink at breakfast", body: "Soya drink replaces milk in porridge and stays cheap." }, TIP_PACKS, TIP_SWAP],
  },
  {
    slug: "microwave-only-meal-plan",
    frSlug: "menu-micro-ondes-uniquement",
    navLabel: "Microwave only",
    h1: "Weekly meal plan with only a microwave (€30)",
    metaTitle: "Microwave-only meal plan: 21 meals for €30",
    metaDescription:
      "No hob or oven? A full meal plan you can make in a microwave for €30 max: easy recipes and a shopping list.",
    angle:
      "No hob, no oven: just a microwave, as in many student rooms and offices. Every recipe in this plan is made in the microwave or needs no cooking at all.",
    tips: [{ title: "Cover your dishes", body: "A lid or an upside-down plate stops food drying out and speeds up cooking." }, TIP_PACKS, TIP_SWAP],
  },
  {
    slug: "no-cook-meal-plan-week",
    frSlug: "menu-sans-cuisson-semaine",
    navLabel: "No-cook",
    h1: "No-cook weekly meal plan (€35)",
    metaTitle: "No-cook meal plan for the week: 21 meals for €35",
    metaDescription:
      "No cooking equipment? A 21-meal no-cook plan for €35 max: salads, wraps, sandwiches and a shopping list.",
    angle:
      "Without any cooking equipment (temporary accommodation, moving house, summer), you can still eat well: mixed salads, wraps, sandwiches and toast, with tinned food and raw vegetables.",
    tips: [{ title: "Tins are your friends", body: "Chickpeas, beans, sweetcorn, tuna: already cooked, they go straight into a salad." }, TIP_PACKS, TIP_SWAP],
  },
  {
    slug: "cheap-air-fryer-meal-plan",
    frSlug: "menu-air-fryer-pas-cher",
    navLabel: "Air fryer",
    h1: "Cheap air fryer meal plan for the week (€30)",
    metaTitle: "Cheap air fryer meal plan: a week for €30",
    metaDescription:
      "A budget meal plan for cooking with an air fryer (and microwave): 21 meals for €30 max, recipes and a shopping list.",
    angle:
      "An air fryer can replace a small oven: potatoes, bakes, tortilla pizzas or crispy tofu. This plan is designed for an air fryer and a microwave, with no hob.",
    tips: [{ title: "Don't overload the basket", body: "A single layer of food in the air fryer basket cooks more evenly." }, TIP_PACKS, TIP_SWAP],
  },
  {
    slug: "cheap-meal-plan-with-oven",
    frSlug: "menu-avec-four-pas-cher",
    navLabel: "With oven · €25",
    h1: "Cheap weekly meal plan with an oven (€25)",
    metaTitle: "Cheap meal plan with an oven: a week for €25",
    metaDescription:
      "Hob, oven and microwave: a 21-meal plan for €25 max, with oven recipes and a shopping list.",
    angle:
      "With a hob, an oven and a microwave, every recipe in the catalogue is possible. This plan stays under €25 by picking the cheapest dishes.",
    tips: [TIP_PACKS, TIP_PANTRY, TIP_SWAP],
  },
  {
    slug: "quick-15-minute-meal-plan",
    frSlug: "menu-rapide-15-minutes",
    navLabel: "15 minutes max",
    h1: "Quick weekly meal plan: 15 minutes max per meal",
    metaTitle: "Quick meal plan: 15-minute meals, €30 a week",
    metaDescription:
      "No time to cook? 21 meals ready in 15 minutes max for €30 a week: express recipes and a shopping list.",
    angle:
      "For busy weeks, every recipe in this plan takes 15 minutes at most, cooking included. The budget is a little higher, because the quickest recipes aren't always the cheapest.",
    tips: [{ title: "Prepare the night before", body: "Overnight oats or a salad can be made in the evening for the next day: zero minutes in the morning." }, TIP_PACKS, TIP_SWAP],
  },
  {
    slug: "cold-lunchbox-meal-plan",
    frSlug: "menu-lunchbox-froid-le-midi",
    navLabel: "Lunchbox: cold lunches",
    h1: "Lunchbox meal plan: cold lunches, hot dinners (€25)",
    metaTitle: "Cheap lunchbox meal plan: cold lunches, €25 a week",
    metaDescription:
      "No microwave at work or uni? Cold take-away lunches and a hot dinner, for €25 a week.",
    angle:
      "When you eat at the office or at uni without a microwave, you need lunches that are eaten cold: hearty salads, wraps and sandwiches. In the evening, a hot meal.",
    tips: [{ title: "An airtight box", body: "Pulse salads keep for 2–3 days in the fridge: make enough for several lunches." }, TIP_PACKS, TIP_SWAP],
  },
  {
    slug: "cheap-summer-cold-meal-plan",
    frSlug: "menu-ete-plats-froids",
    navLabel: "Summer: cold meals",
    h1: "Cheap summer meal plan: cold dishes for the week (€30)",
    metaTitle: "Cheap summer meal plan: cold meals, €30 a week",
    metaDescription:
      "When it's hot: a plan of cold, fresh dishes (salads, wraps, tabbouleh) for €30 a week, with a shopping list.",
    angle:
      "When it's hot, you want something fresh and to spend as little time as possible at the hob. This plan favours salads, wraps and tabbouleh.",
    tips: [{ title: "Cook in the morning", body: "Cook rice, couscous or lentils in the cool of the morning, then assemble your salads at the last minute." }, TIP_PACKS, TIP_SWAP],
  },
];

export function getMenuPageEn(slug: string): MenuPageEn | undefined {
  return MENU_PAGES_EN.find((p) => p.slug === slug);
}

/** French source page (engine input, seed, group). */
export function sourceOf(page: MenuPageEn): MenuPage {
  const fr = getMenuPage(page.frSlug);
  if (!fr) throw new Error(`Page FR introuvable : ${page.frSlug}`);
  return fr;
}

export function enPageForFrSlug(frSlug: string): MenuPageEn | undefined {
  return MENU_PAGES_EN.find((p) => p.frSlug === frSlug);
}

export function relatedMenuPagesEn(page: MenuPageEn, count = 6): MenuPageEn[] {
  const group = sourceOf(page).group;
  const same = MENU_PAGES_EN.filter((p) => p.slug !== page.slug && sourceOf(p).group === group);
  const others = MENU_PAGES_EN.filter((p) => p.slug !== page.slug && sourceOf(p).group !== group);
  return [...same, ...others].slice(0, count);
}
