import type { PushTopic } from "./shared";

export type PushMessage = { title: string; body: string; url: string; tag: string };

const MESSAGES: Record<PushTopic, Record<"fr" | "en", PushMessage>> = {
  menu: {
    fr: {
      title: "Ton menu de la semaine",
      body: "Prépare ton menu et ta liste de courses en 1 minute, dans ton budget.",
      url: "/generateur",
      tag: "mb-menu",
    },
    en: {
      title: "Your weekly meal plan",
      body: "Plan your meals and shopping list in a minute, on budget.",
      url: "/generateur",
      tag: "mb-menu",
    },
  },
  ticket: {
    fr: {
      title: "Tu as fait tes courses ?",
      body: "Note le montant de ton ticket pour suivre tes économies et tes défis.",
      url: "/courses",
      tag: "mb-ticket",
    },
    en: {
      title: "Done your shopping?",
      body: "Enter your receipt total to track your savings and challenges.",
      url: "/courses",
      tag: "mb-ticket",
    },
  },
};

export function pushMessage(topic: PushTopic, locale: string): PushMessage {
  return MESSAGES[topic][locale === "en" ? "en" : "fr"];
}
