import { ImageResponse } from "next/og";
import { z } from "zod";

import { SHARE_IMAGE_SIZE } from "@/config/share-image";
import { FantasyShareCard, loadFantasyShareCard } from "@/features/fantasy";
import { logger } from "@/lib/logger";

/** PNG of a squad's scored gameweek, for sharing on WhatsApp / socials. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ teamId: string }> },
): Promise<Response> {
  const { teamId } = await params;
  const gw = new URL(request.url).searchParams.get("gw");
  if (!z.uuid().safeParse(teamId).success || (gw && !z.uuid().safeParse(gw).success)) {
    return new Response("Not found", { status: 404 });
  }
  try {
    const data = await loadFantasyShareCard(teamId, gw);
    if (!data) return new Response("No scored gameweek yet", { status: 404 });
    return new ImageResponse(<FantasyShareCard data={data} />, {
      ...SHARE_IMAGE_SIZE,
      headers: { "Cache-Control": "public, max-age=300" },
    });
  } catch (error) {
    logger.error("fantasy_share_image_failed", { error });
    return new Response("Image failed", { status: 500 });
  }
}
