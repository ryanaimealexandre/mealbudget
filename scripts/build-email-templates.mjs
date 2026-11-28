/**
 * Génère les modèles d'e-mails d'authentification Supabase (HTML compatible
 * messageries : tableaux et styles en ligne, sans image externe ni SVG).
 *
 * Usage : npm run emails:build  →  supabase/templates/*.html + supabase/templates/subjects.json
 * À copier ensuite dans Supabase › Authentication › Emails › Templates.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const C = {
  green: "#173f2f",
  green2: "#4f8f5f",
  light: "#e4f1dc",
  cream: "#faf8f3",
  text: "#10241b",
  muted: "#5c6a62",
  border: "#e5e0d4",
};
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const SITE = "https://mealbudget.eu";
const CONTACT = "contact@mealbudget.eu";

function layout({ preheader, title, intro, button, after, note }) {
  const btn = button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 8px">
        <tr><td style="border-radius:12px;background:${C.green}">
          <a href="${button.href}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:${FONT};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:12px">${button.label}</a>
        </td></tr>
      </table>
      <p style="margin:16px 0 0;font-family:${FONT};font-size:12px;line-height:18px;color:${C.muted}">Le bouton ne fonctionne pas ? Copie ce lien dans ton navigateur :<br>
        <a href="${button.href}" style="color:${C.green2};word-break:break-all">${button.href}</a></p>`
    : "";
  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background:${C.cream}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}</div>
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
        <h1 style="margin:0 0 14px;font-family:${FONT};font-size:24px;line-height:30px;font-weight:700;color:${C.text};letter-spacing:-0.4px">${title}</h1>
        <p style="margin:0;font-family:${FONT};font-size:16px;line-height:25px;color:${C.text}">${intro}</p>
        ${btn}
        ${after ?? ""}
        ${note ? `<p style="margin:28px 0 0;padding-top:20px;border-top:1px solid ${C.border};font-family:${FONT};font-size:13px;line-height:20px;color:${C.muted}">${note}</p>` : ""}
      </td></tr>
      <tr><td style="padding:22px 8px 0;text-align:center;font-family:${FONT};font-size:12px;line-height:19px;color:${C.muted}">
        Mange toute la semaine avec un petit budget, sans te prendre la tête.<br>
        <a href="${SITE}" style="color:${C.green2};text-decoration:none">mealbudget.eu</a> · <a href="mailto:${CONTACT}" style="color:${C.green2};text-decoration:none">${CONTACT}</a><br>
        <span style="color:#9aa39d">Cet e-mail automatique t'a été envoyé suite à une action sur ton compte MealBudget.</span>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>
`;
}

const codeBlock = (token) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 6px"><tr>
    <td style="background:${C.light};border-radius:14px;padding:16px 26px;font-family:'SFMono-Regular',Consolas,monospace;font-size:30px;font-weight:700;letter-spacing:8px;color:${C.green}">${token}</td>
  </tr></table>`;

const TEMPLATES = {
  confirmation: {
    subject: "Confirme ton adresse e-mail · MealBudget",
    html: layout({
      preheader: "Un clic pour activer ton compte et retrouver tes menus partout.",
      title: "Bienvenue sur MealBudget 👋",
      intro:
        "Merci pour ton inscription ! Confirme ton adresse e-mail pour activer ton compte : tes menus, tes listes de courses et tes préférences te suivront sur tous tes appareils.",
      button: { href: "{{ .ConfirmationURL }}", label: "Confirmer mon adresse" },
      note: "Tu n'as pas créé de compte MealBudget ? Ignore simplement cet e-mail : aucun compte ne sera activé.",
    }),
  },
  recovery: {
    subject: "Réinitialise ton mot de passe · MealBudget",
    html: layout({
      preheader: "Choisis un nouveau mot de passe en un clic. Le lien expire bientôt.",
      title: "Mot de passe oublié ?",
      intro:
        "Pas de souci, ça arrive. Clique sur le bouton ci-dessous pour choisir un nouveau mot de passe. Pour ta sécurité, ce lien n'est valable qu'une seule fois et pendant une durée limitée.",
      button: { href: "{{ .ConfirmationURL }}", label: "Choisir un nouveau mot de passe" },
      note: "Tu n'es pas à l'origine de cette demande ? Ignore cet e-mail : ton mot de passe actuel reste inchangé.",
    }),
  },
  email_change: {
    subject: "Confirme ta nouvelle adresse e-mail · MealBudget",
    html: layout({
      preheader: "Valide le changement d'adresse de ton compte MealBudget.",
      title: "Changement d'adresse e-mail",
      intro:
        "Tu as demandé à remplacer l'adresse de ton compte <strong>{{ .Email }}</strong> par <strong>{{ .NewEmail }}</strong>. Confirme ce changement en cliquant sur le bouton ci-dessous.",
      button: { href: "{{ .ConfirmationURL }}", label: "Confirmer le changement" },
      note: `Tu n'as rien demandé ? Ne clique pas sur le bouton et écris-nous à <a href="mailto:${CONTACT}" style="color:${C.green2}">${CONTACT}</a>.`,
    }),
  },
  magic_link: {
    subject: "Ton lien de connexion · MealBudget",
    html: layout({
      preheader: "Connecte-toi à MealBudget en un clic, sans mot de passe.",
      title: "Ton lien de connexion",
      intro: "Clique sur le bouton ci-dessous pour te connecter à MealBudget. Ce lien n'est valable qu'une seule fois.",
      button: { href: "{{ .ConfirmationURL }}", label: "Me connecter" },
      note: "Tu n'as pas demandé à te connecter ? Ignore cet e-mail, ton compte reste protégé.",
    }),
  },
  invite: {
    subject: "Tu es invité sur MealBudget",
    html: layout({
      preheader: "Crée ton compte et planifie tes repas à petit budget.",
      title: "Tu es invité sur MealBudget 🎉",
      intro:
        "On t'a invité à rejoindre MealBudget, le planificateur de repas pour petits budgets : menus de la semaine, recettes simples et liste de courses automatique.",
      button: { href: "{{ .ConfirmationURL }}", label: "Accepter l'invitation" },
      note: "Tu ne connais pas l'expéditeur de cette invitation ? Ignore simplement cet e-mail.",
    }),
  },
  reauthentication: {
    subject: "Ton code de vérification · MealBudget",
    html: layout({
      preheader: "Ton code de vérification MealBudget.",
      title: "Ton code de vérification",
      intro: "Saisis ce code dans MealBudget pour confirmer qu'il s'agit bien de toi :",
      after: codeBlock("{{ .Token }}"),
      note: "Ne communique jamais ce code. Tu n'es pas à l'origine de cette demande ? Change ton mot de passe par précaution.",
    }),
  },
};

const dir = resolve(process.cwd(), "supabase", "templates");
mkdirSync(dir, { recursive: true });
const subjects = {};
for (const [name, t] of Object.entries(TEMPLATES)) {
  writeFileSync(resolve(dir, `${name}.html`), t.html, "utf8");
  subjects[name] = t.subject;
}
writeFileSync(resolve(dir, "subjects.json"), JSON.stringify(subjects, null, 2) + "\n", "utf8");
console.log(`✓ ${Object.keys(TEMPLATES).length} modèles écrits dans ${dir}`);
