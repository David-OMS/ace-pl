export type NamedPriceChange = { name: string; oldPrice: number; newPrice: number };

const fmt = (price: number): string => `₦${price.toFixed(1)}m`;

/** Admin push text for one automatic price run, e.g. "Up: Ladipo ₦6.1m · Down: Tobi ₦6.4m". */
export function priceRunMessage(
  gameweek: number | null,
  changes: readonly NamedPriceChange[],
): { title: string; body: string } {
  const label = gameweek ? `GW${gameweek}` : "Gameweek";
  const ups = changes.filter((c) => c.newPrice > c.oldPrice);
  const downs = changes.filter((c) => c.newPrice < c.oldPrice);
  if (changes.length === 0) {
    return { title: `${label} prices: no changes`, body: "No player hit the transfer threshold." };
  }
  const list = (rows: readonly NamedPriceChange[]): string =>
    rows.map((c) => `${c.name} ${fmt(c.oldPrice)}→${fmt(c.newPrice)}`).join(", ");
  const parts = [
    ups.length > 0 ? `Up: ${list(ups)}` : null,
    downs.length > 0 ? `Down: ${list(downs)}` : null,
  ].filter(Boolean);
  return {
    title: `${label} prices updated: ${ups.length} up, ${downs.length} down`,
    body: parts.join(" · "),
  };
}
