import { getCurrentUser } from "@/features/auth";
import { getHomeSnapshot, HomeScreen } from "@/features/home";
import { loadFixturePolls, readVoterId } from "@/features/predictions/server";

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
  return <HomeScreen snapshot={snapshot} polls={polls} nowMs={nowMs} />;
}
