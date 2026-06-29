import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getTeams, getBracketMatches } from "@/lib/queries";
import { ROUNDS, ROUND_LABELS } from "@/lib/bracket";
import { flagEmoji } from "@/lib/flags";
import { AddTeamForm } from "@/components/admin/AddTeamForm";
import { MatchRow } from "@/components/admin/MatchRow";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/join");
  if (!session.isAdmin) redirect("/bracket");

  const [teams, matches] = await Promise.all([
    getTeams(),
    getBracketMatches(),
  ]);

  return (
    <div className="flex-1 p-4 sm:p-8">
      <div className="max-w-5xl mx-auto flex flex-col gap-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">
            Admin
          </h1>
          <p className="text-white/70 text-sm max-w-2xl">
            Add teams, set up the Round of 32 matchups, and enter results as
            they happen. Winners automatically advance into the next round
            and update everyone&apos;s score.
          </p>
        </div>

        <section className="card p-4">
          <h2 className="font-bold mb-3">Teams ({teams.length})</h2>
          <AddTeamForm />
          {teams.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {teams.map((t) => (
                <li
                  key={t.id}
                  className="flex items-center gap-1.5 bg-black/5 rounded-full px-3 py-1 text-sm"
                >
                  <span>{flagEmoji(t.code) ?? ""}</span>
                  {t.name}
                  {t.code && !flagEmoji(t.code) && (
                    <span className="text-muted text-xs">({t.code})</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {ROUNDS.map((round) => (
          <section key={round}>
            <h2 className="font-bold text-white mb-3">
              {ROUND_LABELS[round]}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {matches
                .filter((m) => m.round === round)
                .map((m) => (
                  <MatchRow key={m.id} match={m} teams={teams} />
                ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
