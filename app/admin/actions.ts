"use server";

import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { matches, teams } from "@/lib/db/schema";
import { getSession } from "@/lib/session";
import { nextRound, nextSlot, nextSide, type Round } from "@/lib/bracket";

async function requireAdmin() {
  const session = await getSession();
  if (!session?.isAdmin) {
    throw new Error("Admin access required.");
  }
  return session;
}

export async function createTeam(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  const code = String(formData.get("code") ?? "").trim().toUpperCase();

  if (!name) return { error: "Team name is required." };
  if (code && !/^[A-Z]{2,3}$/.test(code)) {
    return { error: "Code must be 2-3 letters (ISO country code)." };
  }

  await db.insert(teams).values({ name, code: code || null });
  revalidatePath("/admin");
  return { ok: true };
}

export async function setMatchTeams(
  matchId: number,
  team1Id: number | null,
  team2Id: number | null,
  kickoffAt: string | null
) {
  await requireAdmin();
  if (team1Id !== null && team2Id !== null && team1Id === team2Id) {
    return { error: "A match needs two different teams." };
  }
  await db
    .update(matches)
    .set({
      team1Id,
      team2Id,
      kickoffAt: kickoffAt ? new Date(kickoffAt) : null,
    })
    .where(eq(matches.id, matchId));

  revalidatePath("/admin");
  revalidatePath("/bracket");
  return { ok: true };
}

async function clearMatchWinner(matchId: number) {
  const [match] = await db.select().from(matches).where(eq(matches.id, matchId)).limit(1);
  if (!match || !match.winnerId) return;

  await db.update(matches).set({ winnerId: null }).where(eq(matches.id, matchId));

  const nr = nextRound(match.round as Round);
  if (!nr) return;

  const nSlot = nextSlot(match.slot);
  const side = nextSide(match.slot);

  const [nextMatch] = await db
    .select()
    .from(matches)
    .where(and(eq(matches.round, nr), eq(matches.slot, nSlot)))
    .limit(1);
  if (!nextMatch) return;

  if (
    (side === 1 && nextMatch.team1Id === match.winnerId) ||
    (side === 2 && nextMatch.team2Id === match.winnerId)
  ) {
    await clearMatchWinner(nextMatch.id);
    if (side === 1) {
      await db
        .update(matches)
        .set({ team1Id: null })
        .where(eq(matches.id, nextMatch.id));
    } else {
      await db
        .update(matches)
        .set({ team2Id: null })
        .where(eq(matches.id, nextMatch.id));
    }
  }
}

export async function setMatchWinner(matchId: number, winnerId: number) {
  await requireAdmin();

  const [match] = await db.select().from(matches).where(eq(matches.id, matchId)).limit(1);
  if (!match) return { error: "Match not found." };
  if (winnerId !== match.team1Id && winnerId !== match.team2Id) {
    return { error: "Winner must be one of the two teams in this match." };
  }

  // If changing an already-decided winner, unwind downstream advancement first.
  if (match.winnerId && match.winnerId !== winnerId) {
    await clearMatchWinner(matchId);
  }

  await db.update(matches).set({ winnerId }).where(eq(matches.id, matchId));

  const nr = nextRound(match.round as Round);
  if (nr) {
    const nSlot = nextSlot(match.slot);
    const side = nextSide(match.slot);
    if (side === 1) {
      await db
        .update(matches)
        .set({ team1Id: winnerId })
        .where(and(eq(matches.round, nr), eq(matches.slot, nSlot)));
    } else {
      await db
        .update(matches)
        .set({ team2Id: winnerId })
        .where(and(eq(matches.round, nr), eq(matches.slot, nSlot)));
    }
  }

  revalidatePath("/admin");
  revalidatePath("/bracket");
  revalidatePath("/leaderboard");
  return { ok: true };
}

export async function clearMatchWinnerAction(matchId: number) {
  await requireAdmin();
  await clearMatchWinner(matchId);
  revalidatePath("/admin");
  revalidatePath("/bracket");
  revalidatePath("/leaderboard");
  return { ok: true };
}
