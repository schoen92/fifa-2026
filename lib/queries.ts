import { alias } from "drizzle-orm/pg-core";
import { asc, eq } from "drizzle-orm";
import { db } from "./db";
import { matches, picks, teams, users } from "./db/schema";
import { ROUND_POINTS, ROUNDS, type Round } from "./bracket";

export { isMatchLocked } from "./bracket";

export type TeamInfo = { id: number; name: string; code: string | null };

export type MatchInfo = {
  id: number;
  round: Round;
  slot: number;
  team1: TeamInfo | null;
  team2: TeamInfo | null;
  winnerId: number | null;
  kickoffAt: Date | null;
};

export async function getTeams(): Promise<TeamInfo[]> {
  return db
    .select({ id: teams.id, name: teams.name, code: teams.code })
    .from(teams)
    .orderBy(asc(teams.name));
}

export async function getBracketMatches(): Promise<MatchInfo[]> {
  const t1 = alias(teams, "t1");
  const t2 = alias(teams, "t2");

  const rows = await db
    .select({
      id: matches.id,
      round: matches.round,
      slot: matches.slot,
      winnerId: matches.winnerId,
      kickoffAt: matches.kickoffAt,
      team1Id: t1.id,
      team1Name: t1.name,
      team1Code: t1.code,
      team2Id: t2.id,
      team2Name: t2.name,
      team2Code: t2.code,
    })
    .from(matches)
    .leftJoin(t1, eq(matches.team1Id, t1.id))
    .leftJoin(t2, eq(matches.team2Id, t2.id))
    .orderBy(asc(matches.slot));

  return rows
    .map((r) => ({
      id: r.id,
      round: r.round as Round,
      slot: r.slot,
      winnerId: r.winnerId,
      kickoffAt: r.kickoffAt,
      team1: r.team1Id
        ? { id: r.team1Id, name: r.team1Name!, code: r.team1Code }
        : null,
      team2: r.team2Id
        ? { id: r.team2Id, name: r.team2Name!, code: r.team2Code }
        : null,
    }))
    .sort((a, b) => ROUNDS.indexOf(a.round) - ROUNDS.indexOf(b.round) || a.slot - b.slot);
}

export async function getPicksForUser(
  userId: number
): Promise<Record<number, number>> {
  const rows = await db
    .select({ matchId: picks.matchId, teamId: picks.teamId })
    .from(picks)
    .where(eq(picks.userId, userId));
  const map: Record<number, number> = {};
  for (const r of rows) map[r.matchId] = r.teamId;
  return map;
}

export type LeaderboardEntry = {
  userId: number;
  name: string;
  total: number;
  breakdown: Record<Round, number>;
  correct: number;
  picksMade: number;
};

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const allUsers = await db
    .select({ id: users.id, name: users.name })
    .from(users);
  const allPicks = await db
    .select({
      userId: picks.userId,
      teamId: picks.teamId,
      matchId: picks.matchId,
    })
    .from(picks);
  const allMatches = await db
    .select({
      id: matches.id,
      round: matches.round,
      winnerId: matches.winnerId,
    })
    .from(matches);

  const matchById = new Map(allMatches.map((m) => [m.id, m]));
  const picksByUser = new Map<number, typeof allPicks>();
  for (const p of allPicks) {
    const list = picksByUser.get(p.userId) ?? [];
    list.push(p);
    picksByUser.set(p.userId, list);
  }

  const entries: LeaderboardEntry[] = allUsers.map((u) => {
    const userPicks = picksByUser.get(u.id) ?? [];
    const breakdown: Record<Round, number> = {
      R32: 0,
      R16: 0,
      QF: 0,
      SF: 0,
      F: 0,
    };
    let total = 0;
    let correct = 0;
    for (const p of userPicks) {
      const match = matchById.get(p.matchId);
      if (!match || !match.winnerId) continue;
      if (match.winnerId === p.teamId) {
        const round = match.round as Round;
        const pts = ROUND_POINTS[round];
        breakdown[round] += pts;
        total += pts;
        correct += 1;
      }
    }
    return {
      userId: u.id,
      name: u.name,
      total,
      breakdown,
      correct,
      picksMade: userPicks.length,
    };
  });

  return entries.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
}
