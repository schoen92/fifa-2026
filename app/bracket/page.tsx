import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getBracketMatches, getPicksForUser } from "@/lib/queries";
import { Bracket } from "@/components/Bracket";

export default async function BracketPage() {
  const session = await getSession();
  if (!session) redirect("/join");

  const userId = Number(session.sub);
  const [matches, userPicks] = await Promise.all([
    getBracketMatches(),
    getPicksForUser(userId),
  ]);

  return (
    <div className="flex-1 p-4 sm:p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">
          Knockout Bracket
        </h1>
        <p className="text-white/70 mb-6 text-sm max-w-2xl">
          Tap a team to pick them to advance. Picks lock automatically once a
          match kicks off or its result is in. Later rounds award more
          points.
        </p>
        <Bracket matches={matches} initialPicks={userPicks} />
      </div>
    </div>
  );
}
