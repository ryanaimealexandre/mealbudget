/**
 * Génère les modèles d'e-mails d'authentification Supabase (HTML compatible
 * messageries : tableaux et styles en ligne, sans image externe ni SVG).
 *
 * Bilingues : Supabase envoie un seul modèle par type d'e-mail et ne connaît pas
 * la langue de l'utilisateur. Le texte principal est en français, suivi d'un
 * résumé en anglais ; bouton et objet sont bilingues.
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
  enBg: "#f4f7f2",
};
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const SITE = "https://mealbudget.eu";
const CONTACT = "contact@mealbudget.eu";

function layout({ preheader, title, intro, button, after, note, en }) {
  const btn = button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 8px">
        <tr><td style="border-radius:12px;background:${C.green}">
          <a href="${button.href}" target="_blank" style="display:inline-block;padding:14px 28px;font-family:${FONT};font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:12px">${button.label} <span style="font-weight:400;opacity:.8">· ${button.labelEn}</span></a>
        </td></tr>
      </table>
      <p style="margin:16px 0 0;font-family:${FONT};font-size:12px;line-height:18px;color:${C.muted}">Le bouton ne fonctionne pas ? Copie ce lien dans ton navigateur.<br><span lang="en">Button not working? Copy this link into your browser.</span><br>
        <a href="${button.href}" style="color:${C.green2};word-break:break-all">${button.href}</a></p>`
    : "";
  const english = en
    ? `<p lang="en" style="margin:16px 0 0;padding:12px 14px;background:${C.enBg};border-radius:10px;font-family:${FONT};font-size:14px;line-height:21px;color:${C.muted}"><strong style="color:${C.text}">English · ${en.title}</strong><br>${en.intro}</p>`
    : "";
  const notes = note
    ? `<p style="margin:28px 0 0;padding-top:20px;border-top:1px solid ${C.border};font-family:${FONT};font-size:13px;line-height:20px;color:${C.muted}">${note}${en?.note ? `<br><span lang="en">${en.note}</span>` : ""}</p>`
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
        ${english}
        ${btn}
        ${after ?? ""}
        ${notes}
      </td></tr>
      <tr><td style="padding:22px 8px 0;text-align:center;font-family:${FONT};font-size:12px;line-height:19px;color:${C.muted}">
        Mange toute la semaine avec un petit budget, sans te prendre la tête.<br>
        <a href="${SITE}" style="color:${C.green2};text-decoration:none">mealbudget.eu</a> · <a href="mailto:${CONTACT}" style="color:${C.green2};text-decoration:none">${CONTACT}</a><br>
        <span style="color:#9aa39d">Cet e-mail automatique t'a été envoyé suite à une action sur ton compte MealBudget.<br><span lang="en">This automatic e-mail was sent following an action on your MealBudget account.</span></span>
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
    subject: "Confirme ton adresse e-mail / Confirm your e-mail · MealBudget",
    html: layout({
      preheader: "Un clic pour activer ton compte · One click to activate your account.",
      title: "Bienvenue sur MealBudget 👋",
      intro:
        "Merci pour ton inscription ! Confirme ton adresse e-mail pour activer ton compte : tes menus, tes listes de courses et tes préférences te suivront sur tous tes appareils.",
      button: { href: "{{ .ConfirmationURL }}", label: "Confirmer mon adresse", labelEn: "Confirm" },
      note: "Tu n'as pas créé de compte MealBudget ? Ignore simplement cet e-mail : aucun compte ne sera activé.",
      en: {
        title: "Welcome to MealBudget",
        intro: "Thanks for signing up! Confirm your e-mail address with the button below to activate your account and find your meal plans on all your devices.",
        note: "Didn't create a MealBudget account? Just ignore this e-mail: no account will be activated.",
      },
    }),
  },
  recovery: {
    subject: "Réinitialise ton mot de passe / Reset your password · MealBudget",
    html: layout({
      preheader: "Choisis un nouveau mot de passe · Choose a new password.",
      title: "Mot de passe oublié ?",
      intro:
        "Pas de souci, ça arrive. Clique sur le bouton ci-dessous pour choisir un nouveau mot de passe. Pour ta sécurité, ce lien n'est valable qu'une seule fois et pendant une durée limitée.",
      button: { href: "{{ .ConfirmationURL }}", label: "Choisir un nouveau mot de passe", labelEn: "Reset" },
      note: "Tu n'es pas à l'origine de cette demande ? Ignore cet e-mail : ton mot de passe actuel reste inchangé.",
      en: {
        title: "Forgot your password?",
        intro: "No problem. Click the button below to choose a new password. For your security, this link can only be used once and expires after a short time.",
        note: "Didn't request this? Ignore this e-mail: your current password stays the same.",
      },
    }),
  },
  email_change: {
    subject: "Confirme ta nouvelle adresse / Confirm your new e-mail · MealBudget",
    html: layout({
      preheader: "Valide le changement d'adresse · Confirm your e-mail change.",
      title: "Changement d'adresse e-mail",
      intro:
        "Tu as demandé à remplacer l'adresse de ton compte <strong>{{ .Email }}</strong> par <strong>{{ .NewEmail }}</strong>. Confirme ce changement en cliquant sur le bouton ci-dessous.",
      button: { href: "{{ .ConfirmationURL }}", label: "Confirmer le changement", labelEn: "Confirm" },
      note: `Tu n'as rien demandé ? Ne clique pas sur le bouton et écris-nous à <a href="mailto:${CONTACT}" style="color:${C.green2}">${CONTACT}</a>.`,
      en: {
        title: "E-mail address change",
        intro: "You asked to change your account e-mail from <strong>{{ .Email }}</strong> to <strong>{{ .NewEmail }}</strong>. Confirm with the button below.",
        note: `Didn't ask for this? Don't click the button and write to us at ${CONTACT}.`,
      },
    }),
  },
  magic_link: {
    subject: "Ton lien de connexion / Your sign-in link · MealBudget",
    html: layout({
      preheader: "Connecte-toi en un clic · Sign in with one click.",
      title: "Ton lien de connexion",
      intro: "Clique sur le bouton ci-dessous pour te connecter à MealBudget. Ce lien n'est valable qu'une seule fois.",
      button: { href: "{{ .ConfirmationURL }}", label: "Me connecter", labelEn: "Sign in" },
      note: "Tu n'as pas demandé à te connecter ? Ignore cet e-mail, ton compte reste protégé.",
      en: {
        title: "Your sign-in link",
        intro: "Click the button below to sign in to MealBudget. This link can only be used once.",
        note: "Didn't try to sign in? Ignore this e-mail, your account stays protected.",
      },
    }),
  },
  invite: {
    subject: "Tu es invité sur MealBudget / You're invited to MealBudget",
    html: layout({
      preheader: "Crée ton compte · Create your account.",
      title: "Tu es invité sur MealBudget 🎉",
      intro:
        "On t'a invité à rejoindre MealBudget, le planificateur de repas pour petits budgets : menus de la semaine, recettes simples et liste de courses automatique.",
      button: { href: "{{ .ConfirmationURL }}", label: "Accepter l'invitation", labelEn: "Accept" },
      note: "Tu ne connais pas l'expéditeur de cette invitation ? Ignore simplement cet e-mail.",
      en: {
        title: "You're invited to MealBudget",
        intro: "You've been invited to join MealBudget, the meal planner for small budgets: weekly meal plans, simple recipes and an automatic shopping list.",
        note: "Don't know who sent this invitation? Just ignore this e-mail.",
      },
    }),
  },
  reauthentication: {
    subject: "Ton code de vérification / Your verification code · MealBudget",
    html: layout({
      preheader: "Ton code de vérification · Your verification code.",
      title: "Ton code de vérification",
      intro: "Saisis ce code dans MealBudget pour confirmer qu'il s'agit bien de toi :",
      after: codeBlock("{{ .Token }}"),
      note: "Ne communique jamais ce code. Tu n'es pas à l'origine de cette demande ? Change ton mot de passe par précaution.",
      en: {
        title: "Your verification code",
        intro: "Enter the code below in MealBudget to confirm it's really you.",
        note: "Never share this code. Didn't request it? Change your password as a precaution.",
      },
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
