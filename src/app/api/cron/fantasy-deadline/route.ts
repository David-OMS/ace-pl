import { NextResponse } from "next/server";

import { sendDeadlineReminders } from "@/features/notifications/server";
import { serverEnv } from "@/lib/env/server-env";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

/** Vercel Cron (see vercel.json): deadline-day push reminder. Bearer CRON_SECRET only. */
export async function GET(request: Request): Promise<NextResponse> {
  const secret = serverEnv.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: "cron_not_configured" }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const result = await sendDeadlineReminders(Date.now());
    logger.info("fantasy_deadline_reminders", { result });
    return NextResponse.json(result);
  } catch (error) {
    logger.error("fantasy_deadline_reminders_failed", { error });
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
