import "server-only";

import { NextResponse } from "next/server";
import type { z } from "zod";

/** Réponse d'erreur JSON homogène : { error, code }. */
export function jsonError(status: number, error: string, code = "error", extra?: Record<string, unknown>) {
  return NextResponse.json({ error, code, ...extra }, { status });
}

/** Lit et valide le corps JSON d'une requête avec un schéma Zod. */
export async function parseBody<T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<{ ok: true; data: z.infer<T> } | { ok: false; response: NextResponse }> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return { ok: false, response: jsonError(400, "Corps de requête JSON invalide.", "invalid_json") };
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return {
      ok: false,
      response: jsonError(400, first ? `${first.path.join(".")} : ${first.message}` : "Données invalides.", "invalid_body"),
    };
  }
  return { ok: true, data: parsed.data };
}

/**
 * Limiteur de débit en mémoire (best effort, par instance serveur).
 * Protège les routes coûteuses en calcul contre les abus simples.
 */
const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(request: Request, key: string, max: number, windowMs: number): boolean {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  const id = `${key}:${ip}`;
  const now = Date.now();
  const bucket = buckets.get(id);
  if (!bucket || bucket.reset < now) {
    buckets.set(id, { count: 1, reset: now + windowMs });
    if (buckets.size > 5000) {
      for (const [k, b] of buckets) if (b.reset < now) buckets.delete(k);
    }
    return true;
  }
  bucket.count++;
  return bucket.count <= max;
}
