/**
 * E-mail du rappel du dimanche (HTML compatible messageries : tableaux, styles en ligne,
 * aucune image externe). Une seule langue, celle choisie par l'utilisateur.
 */

// Charte « Marché » : tomate (actions), encre (texte), abricot (fond).
const C = {
  green: "#c7341a",
  green2: "#c7341a",
  cream: "#fff1dc",
  text: "#2a1a12",
  muted: "#6b5444",
  border: "#e6cfa9",
};
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export type ReminderLocale = "fr" | "en";

const COPY = {
  fr: {
    subject: "Ton menu de la semaine t'attend 🥗",
    preheader: "2 minutes pour planifier ta semaine et ta liste de courses.",
    title: "C'est dimanche : on prépare la semaine ?",
    intro:
      "Génère ton menu en 2 minutes : 7 jours de repas dans ton budget, avec la liste de courses rangée par rayon. Pense à indiquer ce qu'il te reste dans le frigo, on l'utilisera en priorité.",
    button: "Préparer ma semaine",
    fridge: "Il te reste des produits ? Regarde aussi ce que tu peux cuisiner avec, sans courses :",
    fridgeLink: "Vider mon frigo",
    why: "Tu reçois cet e-mail parce que tu as activé le rappel du dimanche dans ton profil MealBudget.",
    unsubscribe: "Ne plus recevoir ce rappel",
    tagline: "Mange toute la semaine avec un petit budget, sans te prendre la tête.",
  },
  en: {
    subject: "Your weekly meal plan is waiting 🥗",
    preheader: "2 minutes to plan your week and your shopping list.",
    title: "It's Sunday: shall we plan the week?",
    intro:
      "Generate your plan in 2 minutes: 7 days of meals within your budget, with a shopping list sorted by aisle. Add what's left in your fridge and we'll use it first.",
    button: "Plan my week",
    fridge: "Got leftovers? See what you can cook with them, no shopping needed:",
    fridgeLink: "Empty my fridge",
    why: "You're receiving this e-mail because you turned on the Sunday reminder in your MealBudget profile.",
    unsubscribe: "Stop these reminders",
    tagline: "Eat well all week on a small budget, without the hassle.",
  },
} as const;

export function reminderEmail({ locale, siteUrl, unsubscribeUrl }: { locale: ReminderLocale; siteUrl: string; unsubscribeUrl: string }) {
  const c = COPY[locale];
  const cta = `${siteUrl}/generateur?utm_source=email&utm_medium=reminder&utm_campaign=sunday`;
  const fridge = `${siteUrl}/frigo?utm_source=email&utm_medium=reminder&utm_campaign=sunday`;
  const html = `<!DOCTYPE html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${c.subject}</title>
</head>
<body style="margin:0;padding:0;background:${C.cream}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${c.preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.cream}">
  <tr><td align="center" style="padding:32px 16px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px">
      <tr><td style="padding:0 4px 20px">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
          <td style="width:36px;height:36px;border-radius:10px;background:${C.green};text-align:center;font-size:20px;line-height:36px">🥗</td>
          <td style="padding-left:10px;font-family:${FONT};font-size:19px;font-weight:700;color:${C.text};letter-spacing:-0.3px">Meal<span style="color:${C.green2}">Budget</span></td>
        </tr></table>
      </td></tr>
      <tr><td style="background:#ffffff;border:1px solid ${C.border};border-radius:20px;padding:36px 32px">
        <h1 style="margin:0 0 14px;font-family:${FONT};font-size:24px;line-height:30px;font-weight:700;color:${C.text};letter-spacing:-0.4px">${c.title}</h1>
        <p style="margin:0;font-family:${FONT};font-size:16px;line-height:25px;color:${C.text}">${c.intro}</p>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 8px">
          <tr><td style="border-radius:12px;background:${C.green}">
            <a href="${cta}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:${FONT};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:12px">${c.button}</a>
          </td></tr>
        </table>
        <p style="margin:24px 0 0;font-family:${FONT};font-size:14px;line-height:21px;color:${C.muted}">${c.fridge} <a href="${fridge}" style="color:${C.green2};font-weight:600">${c.fridgeLink}</a></p>
      </td></tr>
      <tr><td style="padding:22px 8px 0;text-align:center;font-family:${FONT};font-size:12px;line-height:19px;color:${C.muted}">
        ${c.tagline}<br>
        <a href="${siteUrl}" style="color:${C.green2};text-decoration:none">mealbudget.eu</a><br>
        <span style="color:#9aa39d">${c.why}</span><br>
        <a href="${unsubscribeUrl}" style="color:${C.muted}">${c.unsubscribe}</a>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>
`;
  const text = `${c.title}\n\n${c.intro}\n\n${c.button} : ${cta}\n\n${c.fridge} ${fridge}\n\n—\n${c.why}\n${c.unsubscribe} : ${unsubscribeUrl}\n`;
  return { subject: c.subject, html, text };
}
