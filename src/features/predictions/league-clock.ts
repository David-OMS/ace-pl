import { SITE } from "@/config/site";
import { leagueToday } from "@/lib/dates/league-today";

const CLOCK_FORMAT = new Intl.DateTimeFormat("en-GB", {
  timeZone: SITE.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Current league date (`YYYY-MM-DD`) and wall-clock time (`HH:MM`) in the league timezone. */
export function readLeagueClock(): { today: string; nowTime: string } {
  return { today: leagueToday(), nowTime: CLOCK_FORMAT.format(new Date()) };
}
