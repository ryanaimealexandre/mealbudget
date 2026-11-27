/**
 * Injecte des données structurées schema.org (JSON-LD).
 * Le contenu est sérialisé et les chevrons échappés pour éviter toute injection HTML.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
