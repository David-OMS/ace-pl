import type { FormResult } from "../domain/calculate-form";

type FormDotsProps = {
  results: readonly FormResult[];
  teamId: string;
};

export function FormDots({ results, teamId }: FormDotsProps): React.JSX.Element {
  return (
    <div className="flex gap-0.5">
      {results.map((result, index) => (
        <FormDot key={`${teamId}-${index}-${result}`} result={result} />
      ))}
    </div>
  );
}

function FormDot({ result }: { result: FormResult }): React.JSX.Element {
  const tone = result === "W" ? "bg-win" : result === "D" ? "bg-draw" : "bg-loss";
  return (
    <span
      className={`inline-grid size-4 place-items-center text-[0.625rem] leading-none font-bold text-hero ${tone}`}
      title={result}
      aria-label={result}
    >
      {result}
    </span>
  );
}
