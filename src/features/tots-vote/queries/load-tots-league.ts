import "server-only";

import { listFanPlayers } from "@/features/fan-players";
import { resolveFanTournament } from "@/features/home";
import { createPublicSupabaseClient } from "@/lib/supabase/public-client";

import type { TotsCandidate } from "../types";

export type TotsLeague = {
  tournamentId: string;
  /** Everyone in a squad this season. */
  players: TotsCandidate[];
};

/** This season's squad players: the only people who can vote, and be voted for. */
export async function loadTotsLeague(): Promise<TotsLeague | null> {
  const tournament = await resolveFanTournament();
  if (!tournament) return null;
  const players = (await listFanPlayers()).flatMap((player): TotsCandidate[] =>
    player.teamName && player.teamColor
      ? [
          {
            id: player.id,
            name: player.name,
            position: player.position,
            teamName: player.teamName,
            teamColor: player.teamColor,
            photoUrl: player.photoUrl,
          },
        ]
      : [],
  );
  return { tournamentId: tournament.id, players };
}

/** The league player this account is linked to, if any. */
export async function findVoterPlayer(
  league: TotsLeague,
  profileId: string,
): Promise<TotsCandidate | null> {
  const { data, error } = await createPublicSupabaseClient()
    .from("players")
    .select("id")
    .eq("profile_id", profileId)
    .maybeSingle();
  if (error) throw error;
  return league.players.find((player) => player.id === data?.id) ?? null;
}
