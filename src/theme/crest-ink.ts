/** Dark ink on light kit colours so near-white crests stay readable. */
export function crestInkForBackground(hex: string): string {
  const normalized = hex.trim().replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return "#ffffff";
  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65 ? "#0e0e0e" : "#ffffff";
}

function relativeLuminance(hex: string): number | null {
  const normalized = hex.trim().replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) return null;
  const channel = (start: number): number => {
    const value = Number.parseInt(normalized.slice(start, start + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

const INK_LUMINANCE = relativeLuminance("#0e0e0e") ?? 0;

/**
 * Text colour for words on a team colour: whichever of ink or white has the higher
 * WCAG contrast (e.g. ink on red #e63946 reaches 4.6:1 where white only reaches 4.2:1).
 */
export function textInkForBackground(hex: string): string {
  const luminance = relativeLuminance(hex);
  if (luminance === null) return "#ffffff";
  const withInk = (luminance + 0.05) / (INK_LUMINANCE + 0.05);
  const withWhite = 1.05 / (luminance + 0.05);
  return withInk > withWhite ? "#0e0e0e" : "#ffffff";
}

/** True when dark ink reads best on this colour (used to pick dark or light UI chrome). */
export function isLightBackground(hex: string): boolean {
  return textInkForBackground(hex) !== "#ffffff";
}
