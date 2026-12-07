import type { Metadata } from "next";

import { requireAdmin } from "@/features/auth";
import {
  FantasyRanksAdminScreen,
  FantasyTransferMonitor,
  listPricedPlayersForAdmin,
  loadTransferMonitor,
} from "@/features/fantasy";
import { resolveFanTournament } from "@/features/home";
import {
  ADMIN_PLAYER_PRICES_PATH,
  PlayersPricesAdminScreen,
  playersCopy,
} from "@/features/players";

export const metadata: Metadata = { title: playersCopy.pricesTitle };

export default async function AdminPlayerPricesPage(): Promise<React.JSX.Element> {
  await requireAdmin(ADMIN_PLAYER_PRICES_PATH);
  // eslint-disable-next-line react-hooks/purity -- server request clock
  const nowMs = Date.now();
  const [players, tournament] = await Promise.all([
    listPricedPlayersForAdmin(),
    resolveFanTournament(),
  ]);
  const monitor = tournament ? await loadTransferMonitor(tournament.id, nowMs) : null;

  return (
    <PlayersPricesAdminScreen>
      {monitor ? <FantasyTransferMonitor monitor={monitor} /> : null}
      <FantasyRanksAdminScreen players={players} />
    </PlayersPricesAdminScreen>
  );
}
