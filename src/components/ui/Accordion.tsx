import { Icon } from "@/components/ui/Icon";

/** Native <details> list, so it works without JavaScript. */
export function Accordion({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className="glass rows overflow-hidden">
      {items.map(({ question, answer }) => (
        <details key={question} className="accordion">
          <summary className="press-row flex min-h-14 items-center justify-between gap-4 px-5 py-3.5 text-[17px] font-semibold">
            {question}
            <Icon name="down" className="size-[18px] shrink-0 text-muted" strokeWidth={2.4} />
          </summary>
          <p className="px-5 pb-5 text-[15px] leading-relaxed text-muted text-pretty">{answer}</p>
        </details>
      ))}
    </div>
  );
}
