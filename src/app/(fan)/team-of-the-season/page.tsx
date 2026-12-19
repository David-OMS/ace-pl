import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getCurrentUser } from "@/features/auth";
import { totsVoteCopy, TotsVoteScreen } from "@/features/tots-vote";
import { loadTotsVote } from "@/features/tots-vote/server";

export const metadata: Metadata = { title: totsVoteCopy.pageTitle };

export default async function TeamOfTheSeasonPage(): Promise<React.JSX.Element> {
  const user = await getCurrentUser();
  // eslint-disable-next-line react-hooks/purity -- server request clock
  const state = await loadTotsVote(user, Date.now());
  if (!state) notFound();
  return <TotsVoteScreen state={state} />;
}
