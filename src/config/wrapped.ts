/** ABL Wrapped: the end-of-season recap that opens before the home page. */
export const WRAPPED = {
  /** Turn the takeover and home banner on or off. */
  enabled: true,
  seasonLabel: "2026",
  path: "/wrapped",
  /** How many players the "Pick any baller" slide suggests after your own card. */
  recommendedCount: 6,
} as const;

/** Story-shaped PNG for WhatsApp status / Instagram stories. */
export const WRAPPED_IMAGE_SIZE = { width: 1080, height: 1920 } as const;
