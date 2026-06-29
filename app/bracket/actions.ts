"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { matches, picks } from "@/lib/db/schema";
import { getSession } from "@/lib/session";
import { isMatchLocked } from "@/lib/bracket";

export async function submitPick(matchId: number, teamId: number) {
  const session = await getSession();
  if (!session) {
    return { error: "You must be logged in to make picks." };
  }

  const [match] = await db
    .select()
    .from(matches)
    .where(eq(matches.id, matchId))
    .limit(1);

  if (!match) return { error: "Match not found." };

  const locked = isMatchLocked({
    team1: match.team1Id ? { id: match.team1Id } : null,
    team2: match.team2Id ? { id: match.team2Id } : null,
    winnerId: match.winnerId,
    kickoffAt: match.kickoffAt,
  });
  if (locked) {
    return { error: "This match is locked and no longer accepting picks." };
  }
  if (teamId !== match.team1Id && teamId !== match.team2Id) {
    return { error: "Invalid team for this match." };
  }

  const userId = Number(session.sub);

  await db
    .insert(picks)
    .values({ userId, matchId, teamId })
    .onConflictDoUpdate({
      target: [picks.userId, picks.matchId],
      set: { teamId, updatedAt: new Date() },
    });

  revalidatePath("/bracket");
  revalidatePath("/leaderboard");
  return { ok: true };
}
