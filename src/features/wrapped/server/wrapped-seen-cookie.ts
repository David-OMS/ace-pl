import "server-only";

import { cookies } from "next/headers";

import { WRAPPED } from "@/config/wrapped";

/** True once this browser has started or skipped Wrapped. */
export async function hasSeenWrapped(): Promise<boolean> {
  const store = await cookies();
  return store.get(WRAPPED.seenCookie)?.value === "1";
}

/** Server Actions only. */
export async function rememberWrappedSeen(): Promise<void> {
  const store = await cookies();
  store.set(WRAPPED.seenCookie, "1", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: WRAPPED.seenMaxAgeSeconds,
    path: "/",
  });
}
