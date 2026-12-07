export const predictionCopy = {
  title: "Who will win??",
  prompt: "Tap your pick to see what everyone thinks.",
  draw: "Draw",
  yourPick: "Your pick",
  closed: "Voting closed",
  totalVotes: (count: number): string => `${count} vote${count === 1 ? "" : "s"}`,
  motmTitle: "Fans' player of the match",
  motmPrompt: "Who was the best player on the pitch? Tap to vote.",
  error: "Couldn't save your pick. Please try again.",
} as const;
