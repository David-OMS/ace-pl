import { SITE } from "@/config/site";

const plural = (count: number, one: string, many = `${one}s`) =>
  `${count} ${count === 1 ? one : many}`;

/** "Billy's", but "The Predators'". */
export const possessive = (name: string) => (name.endsWith("s") ? `${name}'` : `${name}'s`);

export const wrappedCopy = {
  brand: `${SITE.shortName} WRAPPED`,
  league: "ABL",
  close: "Close Wrapped and go to home",
  previous: "Previous slide",
  next: "Next slide",
  slideCount: (index: number, total: number) => `${index + 1} / ${total}`,
  tapToStart: "Tap to start →",
  intro: {
    eyebrow: (season: string) => `SEASON ${season}`,
    hello: (name: string | null) => (name ? `Hey ${name},` : "Welcome to ABL,"),
    titleBefore: "Your",
    titleAfter: ["season,", "wrapped"],
    summary: (teams: number, matchdays: number, goals: number) =>
      `${teams} teams. ${plural(matchdays, "matchday")}. ${plural(goals, "goal")}. Let's look back at the season.`,
  },
  gate: {
    start: "Start my Wrapped",
    startVisitor: "Start Wrapped",
    signIn: "Sign in for your own card",
    skip: "Skip to home",
    playerLine: (team: string | null, stat: string) =>
      `${team ? `${team} · ` : ""}${stat}. Let's look back.`,
    fantasyLine: (teamName: string, rank: string) => ` ${teamName} finished ${rank} in fantasy.`,
    visitorLine: (n: { teams: number; matches: number; goals: number; managers: number }) =>
      `${n.teams} teams, ${n.matches} matches, ${n.goals} goals and ${n.managers} fantasy managers. Here's the season.`,
  },
  banner: {
    title: ["ABL", "Wrapped"],
    mine: "Your season card is ready.",
    visitor: "Relive the season. Sign in for your own card.",
    replay: "Replay →",
  },
  numbers: {
    title: ["The league", "in numbers"],
    matches: "Matches played",
    goals: (ownGoals: number) =>
      ownGoals > 0 ? `Goals (${plural(ownGoals, "own goal")})` : "Goals scored",
    saves: "Keeper saves",
    cards: (yellow: number, red: number) => `Cards: ${yellow} yellow, ${red} red`,
    perGame: "Goals per game",
    managers: "Fantasy managers",
  },
  champions: {
    eyebrow: "YOUR CHAMPIONS",
    points: (points: number) => `${points} PTS`,
    record: (won: number, drawn: number, lost: number) => `W${won} · D${drawn} · L${lost}`,
    goals: (goals: number) => `${goals} GOALS`,
  },
  goldenBoot: {
    eyebrow: "GOLDEN BOOT",
    involvement: (count: number, team: string | null, teamGoals: number) =>
      team ? `Scored or set up ${count} of ${possessive(team)} ${teamGoals} goals.` : "",
    chasers: (groups: readonly { names: readonly string[]; goals: number }[]) =>
      groups.length === 0
        ? ""
        : ` Next: ${groups.map((group) => `${group.names.join(", ")} (${group.goals})`).join(", then ")}.`,
  },
  fantasyKing: {
    eyebrow: (managers: number) => `FANTASY · ${managers} MANAGERS`,
    title: "Fantasy king",
    managedBy: (name: string) => `Managed by ${name}`,
    margin: (points: number, margin: number, runnerUp: string) =>
      `${points} points, ${margin} clear of ${runnerUp}.`,
    you: "YOU",
  },
  teamOfSeason: {
    eyebrow: (formation: string) => `TEAM OF THE SEASON · ${formation}`,
    title: "The dream squad",
    points: "POINTS",
    pts: (points: number) => `${points} pts`,
    subs: "SUBS",
    captain: "C",
    footnote: (n: { cost: string; over: string | null; withCaptain: number; captain: string }) =>
      `Best of every formation, max 3 per club. Costs ${n.cost}${n.over ? `, ${n.over} over budget` : ""}. With ${possessive(n.captain)} armband: ${n.withCaptain}.`,
  },
  armband: {
    title: "The armband",
    captained: (name: string, share: number) =>
      `times ${name} wore the armband, ${share >= 0.5 ? "more than half" : `${Math.round(share * 100)}%`} of all captain picks`,
    haul: (n: { name: string; gameweek: number; backers: number; managers: number }) =>
      `from captain ${n.name} in GW${n.gameweek}. Only ${n.backers} of ${n.managers} managers backed him.`,
    topScorers: "TOP FANTASY SCORERS",
  },
  market: {
    title: ["Transfer", "market"],
    transfers: "Transfers made",
    hits: "Points spent on hits",
    mostIn: (count: number) => `Most bought (${count} times)`,
    mostOut: (count: number) => `Most sold (${count} times)`,
    never: "Managers who never made a transfer",
    bestWeek: (team: string, gameweek: number) => `Best gameweek: ${team}, GW${gameweek}`,
    bench: (team: string, points: number) => `${team} left ${points} points on the bench.`,
    busiest: (team: string, transfers: number, hits: number) =>
      ` ${team} made ${transfers} transfers and paid ${hits} points in hits.`,
  },
  myFantasy: {
    eyebrow: "YOUR FANTASY SEASON",
    rank: (n: { manager: string; rank: string; managers: number; points: number }) =>
      `${n.manager} · ${n.rank} of ${n.managers} · ${n.points} points`,
    bestWeek: (gameweek: number) => `Best gameweek (GW${gameweek})`,
    topped: (weeks: readonly number[]) => `Top score of ${weeks.map((w) => `GW${w}`).join(", ")}`,
    captain: (points: number, gameweek: number) => `Best captain: ${points} pts in GW${gameweek}`,
    mvp: (name: string) => `Points ${name} earned you`,
    transfers: (count: number) => `Hits taken in ${plural(count, "transfer")}`,
    download: "Download my fantasy card",
  },
  picker: {
    title: "Pick any baller",
    you: "YOU",
    recommended: "RECOMMENDED",
    everyone: "Or find anyone",
    choose: "Choose a player",
    youSuffix: " (you)",
    download: (name: string) => `Download ${possessive(name)} card`,
  },
  myCard: {
    title: "Your card is ready",
    download: "Download",
    share: "Share",
    note: "Anyone can open and download anyone's Wrapped.",
  },
  image: {
    brand: `${SITE.name} · WRAPPED`,
  },
  ordinal: (n: number) => {
    const tail = n % 100 >= 11 && n % 100 <= 13 ? "th" : (["th", "st", "nd", "rd"][n % 10] ?? "th");
    return `${n}${n % 10 > 3 ? "th" : tail}`;
  },
  money: (millions: number) => `₦${millions.toFixed(1)}m`,
} as const;
