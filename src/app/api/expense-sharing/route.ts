import { NextResponse } from "next/server";
import { jsonError, parseBody } from "@/lib/api";
import { expenseSharingSchema } from "@/lib/domain/schemas";
import { EMPTY_EXPENSE_SHARING } from "@/lib/expenses";
import { getCurrentUser } from "@/lib/supabase/server";

/** GET /api/expense-sharing : partage des frais du compte. */
export async function GET() {
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const { data } = await session.supabase
    .from("user_preferences")
    .select("expense_sharing")
    .eq("user_id", session.user.id)
    .maybeSingle();
  const parsed = expenseSharingSchema.safeParse(data?.expense_sharing);
  return NextResponse.json({ state: parsed.success ? parsed.data : EMPTY_EXPENSE_SHARING });
}

/** PUT /api/expense-sharing : remplace le partage des frais. */
export async function PUT(request: Request) {
  const session = await getCurrentUser();
  if (!session) return jsonError(401, "Connexion requise.", "unauthorized");
  const body = await parseBody(request, expenseSharingSchema);
  if (!body.ok) return body.response;
  const { error } = await session.supabase.from("user_preferences").upsert(
    { user_id: session.user.id, expense_sharing: body.data, updated_at: new Date().toISOString() },
    { onConflict: "user_id" },
  );
  if (error) return jsonError(500, "Impossible d'enregistrer le partage des frais.", "db_error");
  return NextResponse.json({ ok: true });
}
