import { predictionCopy } from "../copy";
import { loadFixturePoll } from "../queries/load-fixture-poll";
import { readVoterId } from "../voter-cookie";
import { PredictionPoll } from "./prediction-poll";

export type PredictionFixture = {
  id: string;
  homeTeamName: string;
  homeTeamColor: string;
  awayTeamName: string;
  awayTeamColor: string;
};

type PredictionCardProps = { fixture: PredictionFixture };

export async function PredictionCard({
  fixture,
}: PredictionCardProps): Promise<React.JSX.Element | null> {
  const poll = await loadFixturePoll(fixture.id, await readVoterId());
  if (!poll) return null;

  return (
    <section className="flex flex-col gap-2">
      <div className="px-1">
        <h2 className="font-display text-lg uppercase">{predictionCopy.title}</h2>
      </div>
      <PredictionPoll
        initial={poll}
        homeName={fixture.homeTeamName}
        awayName={fixture.awayTeamName}
        colors={{ home: fixture.homeTeamColor, draw: null, away: fixture.awayTeamColor }}
      />
    </section>
  );
}
