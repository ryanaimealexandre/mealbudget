import "server-only";

/**
 * Envoi d'e-mails transactionnels via l'API Brevo.
 * Désactivé tant que BREVO_API_KEY n'est pas défini (aucun envoi possible).
 * L'expéditeur (EMAIL_FROM) doit appartenir à un domaine authentifié dans Brevo.
 */

export function isEmailConfigured(): boolean {
  return Boolean(process.env.BREVO_API_KEY);
}

function sender(): { name: string; email: string } {
  const raw = process.env.EMAIL_FROM ?? "MealBudget <contact@mealbudget.eu>";
  const m = raw.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  return m ? { name: m[1] || "MealBudget", email: m[2] } : { name: "MealBudget", email: raw.trim() };
}

export async function sendEmail(message: {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
  tags?: string[];
}): Promise<boolean> {
  const key = process.env.BREVO_API_KEY;
  if (!key) return false;
  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        sender: sender(),
        to: [{ email: message.to }],
        subject: message.subject,
        htmlContent: message.html,
        textContent: message.text,
        headers: message.headers,
        tags: message.tags,
      }),
    });
    if (!res.ok) console.error("[email] envoi refusé par Brevo :", res.status);
    return res.ok;
  } catch (e) {
    console.error("[email] envoi impossible :", e instanceof Error ? e.message : e);
    return false;
  }
}
