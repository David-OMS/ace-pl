export const notificationsCopy = {
  enable: "Turn on fantasy deadline reminders",
  disable: "Turn off fantasy deadline reminders",
  blocked: "Notifications are blocked for this site in your browser settings",
  failed: "Couldn't update reminders. Please try again.",
  reminderTitle: (gameweek: number): string => `GW${gameweek} deadline tonight`,
  reminderBody: (time: string): string =>
    `Fantasy deadline is ${time} tonight. Make your transfers and pick your captain!`,
} as const;
