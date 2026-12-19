"use server";

import { rememberWrappedSeen } from "../server/wrapped-seen-cookie";

/** Stop Wrapped taking over the home page on this browser. */
export async function markWrappedSeen(): Promise<void> {
  await rememberWrappedSeen();
}
