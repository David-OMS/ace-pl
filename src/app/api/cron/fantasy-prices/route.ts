import { NextResponse } from "next/server";

import { runAutomaticPriceChanges } from "@/features/fantasy";
import { resolveFanTournament } from "@/features/home";
import { serverEnv } from "@/lib/env/server-env";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

/** Vercel Cron (see vercel.json): post-deadline price changes. Bearer CRON_SECRET only. */
export async function GET(request: Request): Promise<NextResponse> {
  const secret = serverEnv.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: "cron_not_configured" }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const tournament = await resolveFanTournament();
    if (!tournament) return NextResponse.json({ status: "no_tournament" });
    const result = await runAutomaticPriceChanges(tournament.id, Date.now());
    logger.info("fantasy_price_run", { result });
    return NextResponse.json(result);
  } catch (error) {
    logger.error("fantasy_price_run_failed", { error });
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
