import { WRAPPED } from "@/config/wrapped";
import { buildSignInHref, getCurrentUser, type CurrentUser } from "@/features/auth";
import { getHomeSnapshot, HomeScreen } from "@/features/home";
import { loadFixturePolls, readVoterId } from "@/features/predictions/server";
import { TotsHomeSection } from "@/features/tots-vote";
import { loadTotsVote } from "@/features/tots-vote/server";
import { WRAPPED_PATH, WrappedGate, WrappedHomeBanner } from "@/features/wrapped";
import { buildGateIntro, loadWrapped } from "@/features/wrapped/server";

export default async function HomePage(): Promise<React.JSX.Element> {
  const user = await getCurrentUser();
  const snapshot = await getHomeSnapshot(user);
  // Per-browser poll state is never cached with the public snapshot.
  const polls = await loadFixturePolls(
    snapshot.nextFixtures.map((fixture) => fixture.id),
    await readVoterId(),
  );
  // eslint-disable-next-line react-hooks/purity -- server request clock
  const nowMs = Date.now();
  const tots = await loadTotsVote(user, nowMs);
  return (
    <>
      <WrappedEntry user={user} />
      {tots ? <TotsHomeSection state={tots} nowMs={nowMs} /> : null}
      <HomeScreen snapshot={snapshot} polls={polls} nowMs={nowMs} />
    </>
  );
}

/** Season recap: full-screen every time the site is opened, plus a banner at the top of home. */
async function WrappedEntry({ user }: { user: CurrentUser | null }) {
  if (!WRAPPED.enabled) return null;
  const wrapped = await loadWrapped(user);
  if (!wrapped) return null;
  const signInHref = user ? null : buildSignInHref(WRAPPED_PATH);
  return (
    <>
      <WrappedHomeBanner signedIn={user !== null} />
      <WrappedGate intro={buildGateIntro(wrapped.season, wrapped.viewer, signInHref)} />
    </>
  );
}
