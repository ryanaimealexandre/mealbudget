import { getGuide, type Guide } from "./guides";

/**
 * English guides. Each one mirrors a French guide (`frSlug`): same example plan
 * (engine input + seed) and same recipe selection; only the text is in English.
 */
export type GuideEn = {
  slug: string;
  frSlug: string;
  navLabel: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  intro: string[];
  tips: { title: string; body: string }[];
  exampleCaption?: string;
  recipesTitle?: string;
  faq: { q: string; a: string }[];
};

export const GUIDES_EN: GuideEn[] = [
  {
    slug: "how-to-eat-on-20-euros-a-week",
    frSlug: "manger-avec-20-euros-par-semaine",
    navLabel: "Eating on €20 a week",
    title: "How to eat on €20 a week: the method and a sample plan",
    metaTitle: "How to eat on €20 a week: sample plan & shopping list",
    metaDescription:
      "How to eat on €20 a week in France: the products to favour, how to reuse ingredients and a sample meal plan with its shopping list.",
    intro: [
      "Eating on €20 a week is a tight target, but it's achievable if you build your meals around a few basic products sold in large packs: pasta, rice, lentils, oats, tinned tomatoes and vegetables that keep.",
      "The real trick isn't finding “the cheapest recipe”, but reusing the same ingredients across several meals so you never buy anything twice and never throw anything away. That's exactly what the MealBudget planner does.",
    ],
    tips: [
      { title: "Plan before you shop", body: "A menu decided in advance avoids impulse buys and products that end up in the bin." },
      { title: "Think in packs, not grams", body: "A tin of chopped tomatoes covers two or three dishes: choose recipes that use it up." },
      { title: "Lean on pulses", body: "Lentils, chickpeas and kidney beans provide protein cheaply and keep for a long time." },
      { title: "Cook double", body: "A dahl or a chilli cooked for two meals saves you time and money." },
      { title: "Use what you already have", body: "Tell MealBudget what's in your cupboards: those products won't be added to your basket." },
    ],
    exampleCaption: "Generated for 1 person, lunch and dinner, hob + microwave, 30 minutes max.",
    faq: [
      {
        q: "Can you really eat on €20 a week?",
        a: "Yes for lunch and dinner, with simple recipes based on grains, pulses and vegetables that keep. For three meals a day, plan on around €25 with our indicative prices.",
      },
      {
        q: "Are the prices those of my supermarket?",
        a: "No. They are indicative estimates to give an order of magnitude. You can edit them in your shopping list to match your shop.",
      },
      {
        q: "What if I go over budget?",
        a: "MealBudget warns you and suggests cheaper swaps. You can also enter the products you already have at home.",
      },
    ],
  },
  {
    slug: "how-to-eat-on-25-euros-a-week",
    frSlug: "manger-avec-25-euros-par-semaine",
    navLabel: "Eating on €25 a week",
    title: "How to eat on €25 a week, breakfast included",
    metaTitle: "How to eat on €25 a week: full meal plan & shopping list",
    metaDescription:
      "A 7-day plan (breakfast, lunch, dinner) for about €25: the method, smart products and a generated example with its shopping list.",
    intro: [
      "With €25 a week, you can plan three meals a day for one person by relying on very cheap breakfasts (porridge, toast) and main dishes that share their ingredients.",
      "The MealBudget planner prices your basket in whole packs, i.e. what you actually pay at the till, not just the cost of the portions.",
    ],
    tips: [
      { title: "A simple, repeatable breakfast", body: "Oats, milk and a banana: filling and among the cheapest options." },
      { title: "Two or three staples for the week", body: "Pasta, rice or couscous: pick a few and rotate them." },
      { title: "Cheap proteins", body: "Eggs, lentils, chickpeas, tinned tuna: vary them according to your diet." },
      { title: "Frozen food is your friend", body: "Frozen spinach or stir-fry vegetables: no waste, you only take what you need." },
    ],
    exampleCaption: "Generated for 1 person, 3 meals a day, hob + microwave, 30 minutes max.",
    faq: [
      {
        q: "Is the plan balanced?",
        a: "The planner aims for a reasonable calorie intake each day and varies the staples, but it doesn't replace medical or dietary advice.",
      },
      {
        q: "Can I change a meal I don't like?",
        a: "Yes, every meal has a “Replace” button that suggests a cheaper, quicker or simpler option and recalculates the budget.",
      },
    ],
  },
  {
    slug: "cheap-student-meals",
    frSlug: "repas-etudiant-pas-cher",
    navLabel: "Cheap student meals",
    title: "Cheap student meals: ideas, tips and a weekly plan",
    metaTitle: "Cheap student meals: recipe ideas and a budget meal plan",
    metaDescription:
      "Cheap, quick student meal ideas you can make with a hob or a microwave, plus a generated weekly plan with its shopping list.",
    intro: [
      "Between lectures, a tight budget and an often minimal kitchenette, cooking as a student calls for quick recipes with few ingredients and little equipment.",
      "MealBudget starts from your actual equipment (hob, microwave, oven, air fryer… or nothing at all) and the time you have, so it only suggests recipes you can really make.",
    ],
    tips: [
      { title: "5 ingredients or fewer", body: "Short recipes cost less and are doable even during exam weeks." },
      { title: "Sunday meal prep", body: "Make a big batch of chilli or dahl: 2 or 3 meals sorted." },
      { title: "Long-life products", body: "Pasta, rice, tins and frozen food mean you don't throw away forgotten fresh products." },
      { title: "A microwave is often enough", body: "Potatoes, pasta, scrambled eggs or noodle bowls work very well in the microwave." },
    ],
    exampleCaption: "Generated for 1 student, 3 meals a day, hob + microwave, 30 minutes max.",
    recipesTitle: "Quick recipes with 5 ingredients or fewer",
    faq: [
      {
        q: "I only have a microwave, does it work?",
        a: "Yes: select only “Microwave” as your equipment and the planner will only suggest compatible recipes.",
      },
      {
        q: "Do I need an account?",
        a: "No, you can generate your plan without an account. An account lets you find your plans on several devices.",
      },
    ],
  },
  {
    slug: "recipes-under-2-euros",
    frSlug: "recettes-moins-de-2-euros",
    navLabel: "Recipes under €2",
    title: "Recipes under €2 a portion",
    metaTitle: "Recipes under €2 a portion: simple, cheap ideas",
    metaDescription:
      "A selection of simple recipes under €2 a portion (indicative prices): pasta, lentils, eggs, rice… with ingredients and steps.",
    intro: [
      "Here are the recipes in our catalogue with an estimated cost under €2 a portion. The cost is calculated pro rata to the quantities used, with indicative prices.",
      "To know the real amount of your shopping, generate a plan: MealBudget then prices the basket in whole packs and optimises how ingredients are reused.",
    ],
    tips: [
      { title: "Cost per portion isn't everything", body: "A €1 recipe might need a whole jar of spices: that's why the planner thinks over the whole week." },
      { title: "Optional seasonings", body: "Herbs, garlic or spices marked “optional” aren't counted: use them if you have them." },
    ],
    recipesTitle: "All our recipes under €2 a portion",
    faq: [
      {
        q: "How is the price calculated?",
        a: "By multiplying the quantity of each ingredient by its indicative price per kilo, litre or item. Basics like salt or oil are included pro rata.",
      },
    ],
  },
  {
    slug: "cheap-weekly-meal-plan-for-two",
    frSlug: "menu-economique-semaine",
    navLabel: "Cheap weekly plan for two",
    title: "A cheap weekly meal plan, with shopping list",
    metaTitle: "Cheap weekly meal plan: example for 2 & shopping list",
    metaDescription:
      "An example of a cheap weekly meal plan for two, generated automatically with the shopping list and the estimated basket cost.",
    intro: [
      "A well-built weekly plan is the simplest way to cut your shopping bill: you only buy what's planned and every product is used several times.",
      "The example below was generated for two people. Yours will adapt to your budget, equipment, tastes and allergies.",
    ],
    tips: [
      { title: "Start with your budget", body: "Set a realistic amount: the planner does the rest and warns you if it's too tight." },
      { title: "Tick as you go", body: "The list is sorted by aisle and can be ticked off straight from your phone." },
      { title: "Adjust the prices", body: "Edit a product's price in one click to match your shop: everything is recalculated." },
    ],
    exampleCaption: "Generated for 2 people, lunch and dinner, hob + oven + microwave, 30 minutes max.",
    faq: [
      {
        q: "Can the plan work for a family?",
        a: "Yes, enter up to 8 people: quantities and the shopping list are multiplied accordingly.",
      },
      {
        q: "Can I exclude foods?",
        a: "Yes, you can exclude any ingredient in the catalogue and choose your diet and allergies.",
      },
    ],
  },
  {
    slug: "easy-microwave-meals",
    frSlug: "repas-faciles-micro-ondes",
    navLabel: "Easy microwave meals",
    title: "Easy microwave meals",
    metaTitle: "Easy microwave meals: cheap and quick recipes",
    metaDescription:
      "Easy, cheap recipes you can make in a microwave (or with no cooking), ideal in a studio flat or student halls.",
    intro: [
      "No hob, no oven? A microwave is already enough to make complete meals: jacket potatoes, pasta, noodle bowls, scrambled eggs or burritos.",
      "Select “Microwave” as your only equipment in the planner to get a plan you can make entirely with your appliance.",
    ],
    tips: [
      { title: "Cover and stir", body: "A suitable lid and a stir halfway through ensure even cooking." },
      { title: "Pasta in the microwave", body: "Cover generously with water in a large bowl and allow the packet time plus about 3 minutes." },
      { title: "Think no-cook too", body: "Pulse salads, cold wraps and overnight oats go well with the microwave." },
    ],
    exampleCaption: "Generated for 1 person, 3 meals a day, microwave only.",
    recipesTitle: "Recipes you can make in a microwave",
    faq: [
      {
        q: "Are no-cook recipes included?",
        a: "Yes, recipes that need no equipment are always compatible.",
      },
    ],
  },
];

export function getGuideEn(slug: string): GuideEn | undefined {
  return GUIDES_EN.find((g) => g.slug === slug);
}

export function guideSourceOf(g: GuideEn): Guide {
  const fr = getGuide(g.frSlug);
  if (!fr) throw new Error(`Guide FR introuvable : ${g.frSlug}`);
  return fr;
}

export function enGuideForFrSlug(frSlug: string): GuideEn | undefined {
  return GUIDES_EN.find((g) => g.frSlug === frSlug);
}
