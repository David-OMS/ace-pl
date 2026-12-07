import { SamePagePending } from "@/ui/same-page-pending";

import { getTeamRedCards } from "../queries/get-team-red-cards";
import { getTournamentForm } from "../queries/get-tournament-form";
import type { StandingsTournamentChip } from "../queries/list-standings-tournaments";
import type { TournamentStandings } from "../queries/get-tournament-standings";
import { standingsCopy } from "../copy";
import { StandingsAwards } from "./standings-awards";
import { StandingsTable } from "./standings-table";
import { StandingsTournamentChips } from "./standings-tournament-chips";

type StandingsScreenProps = {
  standings: TournamentStandings | null;
  tournaments: readonly StandingsTournamentChip[];
  selectedTournamentId: string | null;
};

export async function StandingsScreen({
  standings,
  tournaments,
  selectedTournamentId,
}: StandingsScreenProps): Promise<React.JSX.Element> {
  const [formRows, redCardsByTeam] = selectedTournamentId
    ? await Promise.all([
        getTournamentForm(selectedTournamentId),
        getTeamRedCards(selectedTournamentId),
      ])
    : [[], {}];
  const formByTeam = new Map(formRows.map((row) => [row.teamId, row.results]));

  return (
    <div className="flex flex-col gap-5 px-4 py-4 lg:gap-6">
      <StandingsTournamentChips tournaments={tournaments} selectedId={selectedTournamentId} />
      <SamePagePending>
        <div className="flex flex-col gap-4">
          {standings ? (
            <>
              <div className="flex flex-col gap-1">
                <p className="text-sm font-bold text-muted">{standings.tournamentName}</p>
                <h1 className="font-display text-4xl leading-none uppercase sm:text-5xl">
                  {standingsCopy.tableTitle}
                </h1>
              </div>
              <StandingsTable rows={standings.rows} formByTeam={formByTeam} />
              <StandingsAwards
                rows={standings.rows}
                formByTeam={formByTeam}
                redCardsByTeam={redCardsByTeam}
              />
            </>
          ) : (
            <p className="text-sm text-muted">{standingsCopy.noTournament}</p>
          )}
        </div>
      </SamePagePending>
    </div>
  );
}
