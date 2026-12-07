import "server-only";

import { cookies } from "next/headers";
import { z } from "zod";

const VOTER_COOKIE = "ace_voter";
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;
const voterIdSchema = z.uuid();

/** Anonymous voter id for this browser, or null if it has not voted yet. */
export async function readVoterId(): Promise<string | null> {
  const store = await cookies();
  const parsed = voterIdSchema.safeParse(store.get(VOTER_COOKIE)?.value);
  return parsed.success ? parsed.data : null;
}

/** Reads the voter id, creating and storing one on first vote. Server Actions only. */
export async function ensureVoterId(): Promise<string> {
  const existing = await readVoterId();
  if (existing) return existing;
  const id = crypto.randomUUID();
  const store = await cookies();
  store.set(VOTER_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_YEAR_SECONDS,
    path: "/",
  });
  return id;
}
