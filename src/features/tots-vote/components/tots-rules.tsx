import { totsVoteCopy as copy } from "../copy";

export function TotsRules(): React.JSX.Element {
  return (
    <section aria-labelledby="tots-rules" className="border-2 border-line bg-surface p-4">
      <h2 id="tots-rules" className="font-display text-2xl uppercase">
        {copy.rules.title}
      </h2>
      <ol className="mt-2 flex list-decimal flex-col gap-1.5 pl-5 text-[15px] leading-snug">
        {copy.rules.items.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ol>
    </section>
  );
}
