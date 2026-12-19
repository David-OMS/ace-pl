import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { WRAPPED } from "@/config/wrapped";
import { getCurrentUser } from "@/features/auth";
import { WrappedStory } from "@/features/wrapped";
import { loadWrapped } from "@/features/wrapped/server";

export const metadata: Metadata = { title: `ABL Wrapped ${WRAPPED.seasonLabel}` };

type WrappedPageProps = { searchParams: Promise<{ from?: string }> };

/** The full-screen season story (no site header or bottom nav). */
export default async function WrappedPage({
  searchParams,
}: WrappedPageProps): Promise<React.JSX.Element> {
  const [{ from }, user] = await Promise.all([searchParams, getCurrentUser()]);
  const wrapped = WRAPPED.enabled ? await loadWrapped(user) : null;
  if (!wrapped) notFound();
  return (
    <main className="bg-hero">
      <WrappedStory
        season={wrapped.season}
        viewer={wrapped.viewer}
        startAt={from === "start" ? 1 : 0}
      />
    </main>
  );
}
