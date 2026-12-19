import { ImageResponse } from "next/og";
import { z } from "zod";

import { WRAPPED_IMAGE_SIZE } from "@/config/wrapped";
import { loadWrappedData, WrappedShareImage } from "@/features/wrapped/server";
import { logger } from "@/lib/logger";

/** Any player's Wrapped card as a story-sized PNG. Public: anyone can download anyone's. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ playerId: string }> },
): Promise<Response> {
  const { playerId } = await params;
  if (!z.uuid().safeParse(playerId).success) return new Response("Not found", { status: 404 });
  try {
    const data = await loadWrappedData();
    const card = data?.season.cards.find((item) => item.playerId === playerId);
    if (!card) return new Response("Not found", { status: 404 });
    return new ImageResponse(<WrappedShareImage card={card} />, {
      ...WRAPPED_IMAGE_SIZE,
      headers: { "Cache-Control": "public, max-age=300" },
    });
  } catch (error) {
    logger.error("wrapped_image_failed", { error });
    return new Response("Image failed", { status: 500 });
  }
}
