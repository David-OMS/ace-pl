/** Colours for generated share images (Satori can't read CSS variables). Match street.css. */
export const SHARE_IMAGE_COLORS = {
  ink: "#0e0e0e",
  paper: "#f4f2ea",
  white: "#ffffff",
  lime: "#d4ff00",
  hot: "#ff3d00",
  grass: "#1f8f3f",
  grassAlt: "#25a148",
  muted: "#5d5d5d",
} as const;

/** Portrait, sized for WhatsApp / Instagram status. */
export const SHARE_IMAGE_SIZE = { width: 1080, height: 1350 } as const;
