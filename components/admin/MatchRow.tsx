"use client";

import { useState, useTransition } from "react";
import clsx from "clsx";
import type { MatchInfo, TeamInfo } from "@/lib/queries";
import {
  setMatchTeams,
  setMatchWinner,
  clearMatchWinnerAction,
} from "@/app/admin/actions";

function toLocalInputValue(d: Date) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function MatchRow({
  match,
  teams,
}: {
  match: MatchInfo;
  teams: TeamInfo[];
}) {
  const [team1Id, setTeam1Id] = useState(
    match.team1 ? String(match.team1.id) : ""
  );
  const [team2Id, setTeam2Id] = useState(
    match.team2 ? String(match.team2.id) : ""
  );
  const [kickoff, setKickoff] = useState(
    match.kickoffAt ? toLocalInputValue(match.kickoffAt) : ""
  );
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  function saveMatchup() {
    setMsg(null);
    startTransition(async () => {
      const iso = kickoff ? new Date(kickoff).toISOString() : null;
      const res = await setMatchTeams(
        match.id,
        team1Id ? Number(team1Id) : null,
        team2Id ? Number(team2Id) : null,
        iso
      );
      setMsg(res?.error ?? "Saved.");
    });
  }

  function pickWinner(winnerId: number) {
    setMsg(null);
    startTransition(async () => {
      const res = await setMatchWinner(match.id, winnerId);
      setMsg(res?.error ?? "Winner set.");
    });
  }

  function clearWinner() {
    setMsg(null);
    startTransition(async () => {
      await clearMatchWinnerAction(match.id);
      setMsg("Winner cleared.");
    });
  }

  return (
    <div className="card p-3 flex flex-col gap-2 text-sm">
      <div className="text-xs text-muted font-semibold">
        {match.round} &middot; Match {match.slot}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <select
          value={team1Id}
          onChange={(e) => setTeam1Id(e.target.value)}
          className="border border-black/15 rounded px-2 py-1 text-sm"
        >
          <option value="">TBD</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
        <select
          value={team2Id}
          onChange={(e) => setTeam2Id(e.target.value)}
          className="border border-black/15 rounded px-2 py-1 text-sm"
        >
          <option value="">TBD</option>
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      <input
        type="datetime-local"
        value={kickoff}
        onChange={(e) => setKickoff(e.target.value)}
        className="border border-black/15 rounded px-2 py-1 text-sm"
      />

      <button
        type="button"
        onClick={saveMatchup}
        disabled={pending}
        className="rounded bg-pitch text-white px-3 py-1.5 text-xs font-semibold hover:bg-pitch-light transition-colors disabled:opacity-60 self-start"
      >
        Save matchup
      </button>

      {match.team1 && match.team2 && (
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-black/10">
          <span className="text-xs text-muted shrink-0">Winner:</span>
          <button
            type="button"
            onClick={() => pickWinner(match.team1!.id)}
            disabled={pending}
            className={clsx(
              "text-xs rounded px-2 py-1 border",
              match.winnerId === match.team1.id
                ? "bg-gold/30 border-gold font-semibold"
                : "border-black/15 hover:bg-black/5"
            )}
          >
            {match.team1.name}
          </button>
          <button
            type="button"
            onClick={() => pickWinner(match.team2!.id)}
            disabled={pending}
            className={clsx(
              "text-xs rounded px-2 py-1 border",
              match.winnerId === match.team2.id
                ? "bg-gold/30 border-gold font-semibold"
                : "border-black/15 hover:bg-black/5"
            )}
          >
            {match.team2.name}
          </button>
          {match.winnerId && (
            <button
              type="button"
              onClick={clearWinner}
              disabled={pending}
              className="text-xs text-red-600 hover:underline"
            >
              clear
            </button>
          )}
        </div>
      )}

      {msg && <p className="text-xs text-muted">{msg}</p>}
    </div>
  );
}
