"use client";

import { AlertCircle, CheckCircle2, Gift, Loader2, MailCheck } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { z } from "zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLocale, useT } from "@/lib/i18n/use-locale";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const emailSchema = z.email("Adresse e-mail invalide.");
const passwordSchema = z.string().min(8, "8 caractères minimum.").max(72, "72 caractères maximum.");

/** Traduit les erreurs Supabase les plus courantes (texte français, traduit à l'affichage). */
function frenchError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "E-mail ou mot de passe incorrect.";
  if (m.includes("email not confirmed")) return "Confirme d'abord ton adresse e-mail (lien reçu par e-mail).";
  if (m.includes("already registered") || m.includes("already been registered")) return "Un compte existe déjà avec cette adresse.";
  if (m.includes("rate limit") || m.includes("too many")) return "Trop de tentatives. Réessaie dans quelques minutes.";
  if (m.includes("password")) return "Mot de passe refusé : choisis-en un plus robuste (8 caractères minimum).";
  return "Une erreur est survenue. Réessaie dans un instant.";
}

function safeNext(next: string | null, fallback: string): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

function Shell({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  const t = useT();
  return (
    <div className="space-y-6">
      <div className="space-y-2 text-center">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t(title)}</h1>
        {subtitle && <p className="text-sm text-muted-foreground">{t(subtitle)}</p>}
      </div>
      <div className="rounded-2xl bg-card p-5 ring-[1.5px] ring-ink sm:p-7">
        {!isSupabaseConfigured() && <NotConfigured />}
        {children}
      </div>
      {footer && <div className="text-center text-sm text-muted-foreground">{footer}</div>}
    </div>
  );
}

function NotConfigured() {
  const t = useT();
  return (
    <Alert className="mb-5 rounded-xl border-warning/30 bg-warning-soft text-warning">
      <AlertCircle />
      <AlertTitle>{t("Comptes pas encore activés")}</AlertTitle>
      <AlertDescription className="text-warning/90">
        {t("L'authentification n'est pas configurée sur ce site. Tu peux utiliser MealBudget sans compte : tes données restent sur cet appareil.")}{" "}
        <Link href="/generateur" className="font-medium underline">
          {t("Générer un menu")}
        </Link>
      </AlertDescription>
    </Alert>
  );
}

function FieldError({ message }: { message?: string }) {
  const t = useT();
  return message ? <p className="text-xs text-destructive">{t(message)}</p> : null;
}

function ErrorAlert({ message }: { message: string | null }) {
  const t = useT();
  if (!message) return null;
  return (
    <Alert variant="destructive" className="rounded-xl">
      <AlertCircle />
      <AlertDescription>{t(message)}</AlertDescription>
    </Alert>
  );
}

// ─────────────────────────── Connexion ───────────────────────────

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"), "/tableau-de-bord");
  const linkError = params.get("erreur");
  const initialError =
    linkError === "lien-expire"
      ? "Ce lien a déjà été utilisé ou a expiré. Si tu viens de confirmer ton adresse, ton compte est actif : connecte-toi."
      : linkError === "lien"
        ? "Ce lien est invalide ou a expiré. Recommence l'opération."
        : null;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(initialError);
  const disabled = !isSupabaseConfigured();
  const t = useT();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    if (!emailSchema.safeParse(email).success) return setError("Adresse e-mail invalide.");
    if (!password) return setError("Indique ton mot de passe.");
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return setError(frenchError(error.message));
    router.push(next);
    router.refresh();
  };

  return (
    <Shell
      title="Content de te revoir"
      subtitle="Connecte-toi pour retrouver tes menus."
      footer={
        <>
          {t("Pas encore de compte ?")}{" "}
          <Link href="/inscription" className="font-medium text-foreground underline-offset-4 hover:underline">
            {t("Créer un compte")}
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={disabled} required />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">{t("Mot de passe")}</Label>
            <Link href="/mot-de-passe-oublie" className="text-xs text-muted-foreground hover:text-foreground">
              {t("Mot de passe oublié ?")}
            </Link>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={disabled}
            required
          />
        </div>
        <ErrorAlert message={error} />
        <Button type="submit" size="lg" className="w-full" disabled={disabled || loading}>
          {loading && <Loader2 className="animate-spin" />}
          {t("Se connecter")}
        </Button>
      </form>
    </Shell>
  );
}

// ─────────────────────────── Inscription ───────────────────────────

export function SignupForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const disabled = !isSupabaseConfigured();
  const t = useT();
  const locale = useLocale();
  // Lien de parrainage : /inscription?ref=CODE (1er mois Premium offert au filleul).
  const rawRef = (useSearchParams().get("ref") ?? "").trim().toUpperCase();
  const referralCode = /^[A-Z0-9]{6,12}$/.test(rawRef) ? rawRef : null;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const errs: Record<string, string> = {};
    if (!emailSchema.safeParse(email).success) errs.email = "Adresse e-mail invalide.";
    const pw = passwordSchema.safeParse(password);
    if (!pw.success) errs.password = pw.error.issues[0].message;
    if (password !== confirm) errs.confirm = "Les mots de passe ne correspondent pas.";
    if (!accepted) errs.accepted = "Tu dois accepter les conditions pour créer un compte.";
    setFieldErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    setError(null);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=/onboarding`, data: referralCode ? { locale, referral_code: referralCode } : { locale } },
    });
    setLoading(false);
    if (error) return setError(frenchError(error.message));
    if (data.session) {
      router.push("/onboarding");
      router.refresh();
    } else {
      setSent(true);
    }
  };

  if (sent) {
    return (
      <Shell title="Vérifie ta boîte mail">
        <div className="space-y-3 text-center">
          <MailCheck className="mx-auto size-10 text-brand-500" />
          <p className="text-sm text-muted-foreground">
            {t("Un lien de confirmation a été envoyé à {email}. Clique dessus pour activer ton compte.", { email })}
          </p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell
      title="Crée ton compte"
      subtitle="Gratuit. Retrouve tes menus sur tous tes appareils."
      footer={
        <>
          {t("Déjà inscrit ?")}{" "}
          <Link href="/connexion" className="font-medium text-foreground underline-offset-4 hover:underline">
            {t("Se connecter")}
          </Link>
        </>
      }
    >
      {referralCode && (
        <p className="mb-4 flex items-start gap-2 rounded-xl bg-brand-50 p-3 text-sm ring-1 ring-brand-100">
          <Gift className="mt-0.5 size-4 shrink-0 text-brand-500" aria-hidden="true" />
          {t("Tu as été invité par un ami : ton premier mois Premium (offre mensuelle) est offert.")}
        </p>
      )}
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">E-mail</Label>
          <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={disabled} aria-invalid={Boolean(fieldErrors.email)} />
          <FieldError message={fieldErrors.email} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">{t("Mot de passe")}</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={disabled}
            aria-invalid={Boolean(fieldErrors.password)}
            aria-describedby="password-hint"
          />
          <p id="password-hint" className="text-xs text-muted-foreground">
            {t("8 caractères minimum.")}
          </p>
          <FieldError message={fieldErrors.password} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="confirm">{t("Confirme le mot de passe")}</Label>
          <Input
            id="confirm"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            disabled={disabled}
            aria-invalid={Boolean(fieldErrors.confirm)}
          />
          <FieldError message={fieldErrors.confirm} />
        </div>
        <div className="flex items-start gap-2.5">
          <Checkbox id="accept" checked={accepted} onCheckedChange={(v) => setAccepted(v === true)} disabled={disabled} className="mt-0.5" />
          <Label htmlFor="accept" className="block text-sm leading-snug font-normal text-muted-foreground">
            {t("J'accepte les")}{" "}
            <Link href={locale === "en" ? "/en/terms" : "/cgu"} className="underline">
              {t("conditions d'utilisation")}
            </Link>{" "}
            {t("et la")}{" "}
            <Link href={locale === "en" ? "/en/privacy" : "/confidentialite"} className="underline">
              {t("politique de confidentialité")}
            </Link>
            .
          </Label>
        </div>
        <FieldError message={fieldErrors.accepted} />
        <ErrorAlert message={error} />
        <Button type="submit" size="lg" className="w-full" disabled={disabled || loading}>
          {loading && <Loader2 className="animate-spin" />}
          {t("Créer mon compte")}
        </Button>
      </form>
    </Shell>
  );
}

// ─────────────────────────── Mot de passe oublié ───────────────────────────

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const disabled = !isSupabaseConfigured();
  const t = useT();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    if (!emailSchema.safeParse(email).success) return setError("Adresse e-mail invalide.");
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/callback?next=/reinitialiser-mot-de-passe`,
    });
    setLoading(false);
    if (error) return setError(frenchError(error.message));
    setSent(true);
  };

  return (
    <Shell
      title="Mot de passe oublié"
      subtitle="Reçois un lien pour choisir un nouveau mot de passe."
      footer={
        <Link href="/connexion" className="underline-offset-4 hover:underline">
          {t("Retour à la connexion")}
        </Link>
      }
    >
      {sent ? (
        <p className="flex items-start gap-2 text-sm">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
          {t("Si un compte existe pour {email}, un e-mail de réinitialisation vient d'être envoyé.", { email })}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={disabled} />
          </div>
          <ErrorAlert message={error} />
          <Button type="submit" size="lg" className="w-full" disabled={disabled || loading}>
            {loading && <Loader2 className="animate-spin" />}
            {t("Envoyer le lien")}
          </Button>
        </form>
      )}
    </Shell>
  );
}

// ─────────────────────────── Nouveau mot de passe ───────────────────────────

export function ResetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const disabled = !isSupabaseConfigured();
  const t = useT();

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const supabase = getBrowserSupabase();
    if (!supabase) return;
    const pw = passwordSchema.safeParse(password);
    if (!pw.success) return setError(pw.error.issues[0].message);
    if (password !== confirm) return setError("Les mots de passe ne correspondent pas.");
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      return setError(
        error.message.toLowerCase().includes("session")
          ? "Ce lien a expiré. Refais une demande de réinitialisation."
          : frenchError(error.message),
      );
    }
    router.push("/tableau-de-bord");
    router.refresh();
  };

  return (
    <Shell title="Nouveau mot de passe" subtitle="Choisis un mot de passe d'au moins 8 caractères.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="password">{t("Nouveau mot de passe")}</Label>
          <Input id="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={disabled} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="confirm">{t("Confirme le mot de passe")}</Label>
          <Input id="confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} disabled={disabled} />
        </div>
        <ErrorAlert message={error} />
        <Button type="submit" size="lg" className="w-full" disabled={disabled || loading}>
          {loading && <Loader2 className="animate-spin" />}
          {t("Enregistrer")}
        </Button>
      </form>
    </Shell>
  );
}
