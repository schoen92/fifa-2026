"use client";

import { useState, useTransition } from "react";
import clsx from "clsx";
import {
  ROUNDS,
  ROUND_LABELS,
  ROUND_MATCH_COUNT,
  ROUND_POINTS,
  isMatchLocked,
  type Round,
} from "@/lib/bracket";
import type { MatchInfo, TeamInfo } from "@/lib/queries";
import { flagEmoji } from "@/lib/flags";
import { submitPick } from "@/app/bracket/actions";

const BASE_ROWS = 16;
const COL_WIDTH = 216;
const COL_GAP = 48;
const ROW_HEIGHT = 60;

function spanFor(round: Round) {
  return BASE_ROWS / ROUND_MATCH_COUNT[round];
}

export function Bracket({
  matches,
  initialPicks,
}: {
  matches: MatchInfo[];
  initialPicks: Record<number, number>;
}) {
  const [picksState, setPicksState] = useState(initialPicks);
  const [pendingMatch, setPendingMatch] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function handlePick(match: MatchInfo, teamId: number) {
    if (isMatchLocked(match)) return;
    setError(null);
    setPendingMatch(match.id);
    const prev = picksState[match.id];
    setPicksState((p) => ({ ...p, [match.id]: teamId }));
    startTransition(async () => {
      const res = await submitPick(match.id, teamId);
      setPendingMatch(null);
      if (res?.error) {
        setError(res.error);
        setPicksState((p) => ({ ...p, [match.id]: prev }));
      }
    });
  }

  return (
    <div className="overflow-x-auto pb-8 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-thin">
      {error && (
        <p className="text-red-100 bg-red-900/50 rounded px-3 py-2 mb-3 text-sm max-w-md">
          {error}
        </p>
      )}
      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(${ROUNDS.length}, ${COL_WIDTH}px)`,
          gridTemplateRows: `40px repeat(${BASE_ROWS}, ${ROW_HEIGHT}px)`,
          columnGap: COL_GAP,
        }}
      >
        {ROUNDS.map((round, colIdx) => (
          <div
            key={`header-${round}`}
            style={{ gridColumn: colIdx + 1, gridRow: 1 }}
            className="flex flex-col items-center justify-center text-white/80 text-xs sm:text-sm font-semibold uppercase tracking-wide"
          >
            {ROUND_LABELS[round]}
            <span className="text-gold/80 font-normal text-[11px] normal-case">
              {ROUND_POINTS[round]} pt{ROUND_POINTS[round] > 1 ? "s" : ""} / pick
            </span>
          </div>
        ))}

        {matches.map((m) => {
          const colIdx = ROUNDS.indexOf(m.round);
          const span = spanFor(m.round);
          const rowStart = (m.slot - 1) * span + 1 + 1; // +1 for header row
          return (
            <div
              key={m.id}
              style={{
                gridColumn: colIdx + 1,
                gridRow: `${rowStart} / span ${span}`,
              }}
              className="relative flex items-center"
            >
              {colIdx > 0 && (
                <>
                  <span
                    className="absolute bg-white/25"
                    style={{ left: -COL_GAP / 2, top: "25%", height: "50%", width: 1.5 }}
                  />
                  <span
                    className="absolute bg-white/25"
                    style={{ left: -COL_GAP / 2, top: "50%", width: COL_GAP / 2, height: 1.5 }}
                  />
                </>
              )}

              <MatchCard
                match={m}
                pickedTeamId={picksState[m.id]}
                isPending={pendingMatch === m.id}
                onPick={(teamId) => handlePick(m, teamId)}
              />

              {colIdx < ROUNDS.length - 1 && (
                <span
                  className="absolute bg-white/25"
                  style={{ right: -COL_GAP / 2, top: "50%", width: COL_GAP / 2, height: 1.5 }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MatchCard({
  match,
  pickedTeamId,
  isPending,
  onPick,
}: {
  match: MatchInfo;
  pickedTeamId: number | undefined;
  isPending: boolean;
  onPick: (teamId: number) => void;
}) {
  const locked = isMatchLocked(match);
  return (
    <div
      className={clsx(
        "card w-full overflow-hidden text-sm transition-opacity",
        isPending && "opacity-60"
      )}
    >
      <TeamRow
        team={match.team1}
        picked={!!match.team1 && pickedTeamId === match.team1.id}
        isWinner={!!match.winnerId && match.winnerId === match.team1?.id}
        disabled={locked || !match.team1 || !match.team2}
        onClick={() => match.team1 && onPick(match.team1.id)}
      />
      <div className="h-px bg-black/10" />
      <TeamRow
        team={match.team2}
        picked={!!match.team2 && pickedTeamId === match.team2.id}
        isWinner={!!match.winnerId && match.winnerId === match.team2?.id}
        disabled={locked || !match.team1 || !match.team2}
        onClick={() => match.team2 && onPick(match.team2.id)}
      />
    </div>
  );
}

function TeamRow({
  team,
  picked,
  isWinner,
  disabled,
  onClick,
}: {
  team: TeamInfo | null;
  picked: boolean;
  isWinner: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  const emoji = flagEmoji(team?.code);
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || !team}
      className={clsx(
        "w-full flex items-center gap-2 px-3 py-2 text-left",
        !team && "text-muted italic",
        picked && !isWinner && "bg-pitch/10",
        isWinner && "bg-gold/25",
        !disabled && team && "hover:bg-black/5 cursor-pointer",
        (disabled || !team) && "cursor-default"
      )}
    >
      <span className="w-5 text-center text-base leading-none shrink-0">
        {emoji ?? (team?.code ? <span className="text-[9px] font-bold text-muted">{team.code}</span> : null)}
      </span>
      <span className={clsx("truncate flex-1", picked && "font-semibold")}>
        {team?.name ?? "TBD"}
      </span>
      {isWinner && <span title="Winner">🏆</span>}
      {picked && !isWinner && <span className="text-pitch text-xs">✓</span>}
    </button>
  );
}
