import { describe, expect, it } from "vitest";
import { MENU_PAGES } from "./menu-pages";
import { MENU_PAGES_EN } from "./menu-pages-en";

describe("pages menu anglaises", () => {
  it("chaque page française a exactement une page anglaise, aux adresses uniques", () => {
    const slugs = MENU_PAGES_EN.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const s of slugs) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    for (const fr of MENU_PAGES) {
      expect(MENU_PAGES_EN.filter((p) => p.frSlug === fr.slug).length, fr.slug).toBe(1);
    }
    expect(MENU_PAGES_EN.length).toBe(MENU_PAGES.length);
  });
});
