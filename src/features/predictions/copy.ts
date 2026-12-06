export const predictionCopy = {
  title: "Who will win??",
  prompt: "Who's winning?",
  draw: "Draw",
  yourPick: "Your pick",
  closed: "Voting closed",
  totalVotes: (count: number): string => `${count} vote${count === 1 ? "" : "s"}`,
  error: "Couldn't save your pick. Please try again.",
} as const;
