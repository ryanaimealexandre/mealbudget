import { ImageResponse } from "next/og";
import { jsonError, rateLimit } from "@/lib/api";
import { findRecipe } from "@/lib/catalog";
import { DAY_NAMES } from "@/lib/format";
import { DAY_NAMES_EN } from "@/lib/i18n/en/catalog-en";
import { recipeEn } from "@/lib/i18n/en/format-en";

const W = 1080;
const H = 1350;

function num(v: string | null, min: number, max: number): number | null {
  const n = Number(v);
  return v !== null && Number.isFinite(n) && n >= min && n <= max ? n : null;
}

function euro(n: number, en: boolean) {
  return en ? `€${n.toFixed(2)}` : `${n.toFixed(2).replace(".", ",")} €`;
}

/**
 * GET /api/menu-image : image à partager du menu (format 4:5, réseaux sociaux).
 * Ne contient que des recettes du catalogue et des montants : aucune donnée personnelle.
 */
export async function GET(request: Request) {
  if (!rateLimit(request, "menu-image", 30, 60_000)) return jsonError(429, "Trop de demandes, réessaie dans une minute.", "rate_limited");
  const q = new URL(request.url).searchParams;
  const en = q.get("l") === "en";
  const total = num(q.get("t"), 0, 2000);
  const budget = num(q.get("b"), 1, 500);
  const people = num(q.get("p"), 1, 8);
  const mealCount = num(q.get("m"), 1, 21);
  const days = num(q.get("d"), 1, 7);
  const recipes = (q.get("r") ?? "").split(",").slice(0, 7).map((id) => findRecipe(id));
  if (total === null || budget === null || people === null || mealCount === null || days === null || recipes.length === 0 || recipes.some((r) => !r)) {
    return jsonError(400, "Paramètres invalides.", "invalid");
  }

  const short = days < 7;
  const dayLabel = (i: number) => (short ? (en ? `Day ${i + 1}` : `Jour ${i + 1}`) : en ? DAY_NAMES_EN[i] : DAY_NAMES[i]);
  const title = short
    ? en ? `${days} days of meals` : `${days} jours de repas`
    : en ? "My week of meals" : "Ma semaine de repas";
  const sub = en
    ? `${mealCount} meals · ${people} ${people > 1 ? "people" : "person"} · budget ${euro(budget, true)}`
    : `${mealCount} repas · ${people} ${people > 1 ? "personnes" : "personne"} · budget ${euro(budget, false).replace(",00", "")}`;

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#f7f5ef", padding: 72, color: "#13261d" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 56, height: 56, borderRadius: 16, background: "#173f2f", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 26, height: 26, borderRadius: 13, background: "#a6d38c" }} />
          </div>
          <div style={{ fontSize: 40, display: "flex" }}>
            <span>Meal</span>
            <span style={{ color: "#3d8a52" }}>Budget</span>
          </div>
        </div>

        <div style={{ marginTop: 64, display: "flex", flexDirection: "column", background: "#173f2f", borderRadius: 40, padding: "48px 56px", color: "#ffffff" }}>
          <div style={{ fontSize: 40, opacity: 0.8 }}>{title}</div>
          <div style={{ fontSize: 112, marginTop: 8, letterSpacing: -2 }}>{euro(total, en)}</div>
          <div style={{ fontSize: 32, opacity: 0.8, marginTop: 8 }}>{sub}</div>
        </div>

        <div style={{ marginTop: 44, display: "flex", flexDirection: "column", gap: 14, flexGrow: 1 }}>
          {recipes.map((r, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", background: "#ffffff", borderRadius: 24, padding: "20px 28px", fontSize: 34 }}>
              <div style={{ width: 210, color: "#5b6b62", display: "flex" }}>{dayLabel(i)}</div>
              <div style={{ flex: 1, display: "flex" }}>{en ? recipeEn(r!).name : r!.name}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 32, display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 30, color: "#5b6b62" }}>
          <span>{en ? "Planned with" : "Menu préparé avec"}</span>
          <span style={{ color: "#173f2f", fontSize: 34 }}>mealbudget.eu</span>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      headers: { "Cache-Control": "public, max-age=86400, s-maxage=604800, immutable" },
    },
  );
}
