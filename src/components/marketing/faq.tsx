import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { JsonLd } from "@/components/seo/json-ld";

/** FAQ accessible + données structurées FAQPage. */
export function Faq({ items, withSchema = true }: { items: { q: string; a: string }[]; withSchema?: boolean }) {
  return (
    <>
      <Accordion type="single" collapsible className="divide-y rounded-2xl bg-card px-5 ring-[1.5px] ring-ink">
        {items.map((item, i) => (
          <AccordionItem key={item.q} value={`q-${i}`} className="border-0">
            <AccordionTrigger className="py-4 text-left text-base font-medium hover:no-underline">{item.q}</AccordionTrigger>
            <AccordionContent className="pb-4 text-sm leading-relaxed text-muted-foreground">{item.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      {withSchema && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: items.map((i) => ({
              "@type": "Question",
              name: i.q,
              acceptedAnswer: { "@type": "Answer", text: i.a },
            })),
          }}
        />
      )}
    </>
  );
}
