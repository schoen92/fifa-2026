export const ROUNDS = ["R32", "R16", "QF", "SF", "F"] as const;
export type Round = (typeof ROUNDS)[number];

export const ROUND_LABELS: Record<Round, string> = {
  R32: "Round of 32",
  R16: "Round of 16",
  QF: "Quarterfinal",
  SF: "Semifinal",
  F: "Final",
};

export const ROUND_SHORT_LABELS: Record<Round, string> = {
  R32: "R32",
  R16: "R16",
  QF: "QF",
  SF: "SF",
  F: "Final",
};

export const ROUND_MATCH_COUNT: Record<Round, number> = {
  R32: 16,
  R16: 8,
  QF: 4,
  SF: 2,
  F: 1,
};

export const ROUND_POINTS: Record<Round, number> = {
  R32: 1,
  R16: 2,
  QF: 4,
  SF: 8,
  F: 16,
};

export function nextRound(round: Round): Round | null {
  const idx = ROUNDS.indexOf(round);
  if (idx === ROUNDS.length - 1) return null;
  return ROUNDS[idx + 1];
}

export function previousRound(round: Round): Round | null {
  const idx = ROUNDS.indexOf(round);
  if (idx === 0) return null;
  return ROUNDS[idx - 1];
}

/** Slot of the match in the next round that this match's winner feeds into. */
export function nextSlot(slot: number): number {
  return Math.ceil(slot / 2);
}

/** Which side (1 or 2) of the next round's match this slot's winner occupies. */
export function nextSide(slot: number): 1 | 2 {
  return slot % 2 === 1 ? 1 : 2;
}

export type LockableMatch = {
  team1: { id: number } | null;
  team2: { id: number } | null;
  winnerId: number | null;
  kickoffAt: Date | null;
};

export function isMatchLocked(match: LockableMatch): boolean {
  if (!match.team1 || !match.team2) return true;
  if (match.winnerId) return true;
  if (match.kickoffAt && new Date() >= match.kickoffAt) return true;
  return false;
}
