import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { getLeaderboard } from "@/lib/queries";
import { ROUNDS, ROUND_SHORT_LABELS } from "@/lib/bracket";
import clsx from "clsx";

export default async function LeaderboardPage() {
  const session = await getSession();
  if (!session) redirect("/join");

  const leaderboard = await getLeaderboard();
  const currentUserId = Number(session.sub);

  return (
    <div className="flex-1 p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">
          Leaderboard
        </h1>
        <p className="text-white/70 mb-6 text-sm">
          Points are earned when your pick matches the actual winner. Later
          rounds are worth more.
        </p>

        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-black/10 text-left text-muted">
                <th className="py-3 px-4 font-semibold w-12">#</th>
                <th className="py-3 px-4 font-semibold">Name</th>
                {ROUNDS.map((r) => (
                  <th
                    key={r}
                    className="py-3 px-2 font-semibold text-center hidden sm:table-cell"
                  >
                    {ROUND_SHORT_LABELS[r]}
                  </th>
                ))}
                <th className="py-3 px-4 font-semibold text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-6 px-4 text-center text-muted">
                    No one has joined yet.
                  </td>
                </tr>
              )}
              {leaderboard.map((entry, i) => (
                <tr
                  key={entry.userId}
                  className={clsx(
                    "border-b border-black/5 last:border-0",
                    entry.userId === currentUserId && "bg-pitch/5"
                  )}
                >
                  <td className="py-3 px-4 font-semibold text-muted">
                    {i + 1}
                  </td>
                  <td className="py-3 px-4 font-medium">
                    {entry.name}
                    {entry.userId === currentUserId && (
                      <span className="text-xs text-pitch ml-1.5">(you)</span>
                    )}
                  </td>
                  {ROUNDS.map((r) => (
                    <td
                      key={r}
                      className="py-3 px-2 text-center text-muted hidden sm:table-cell"
                    >
                      {entry.breakdown[r] > 0 ? entry.breakdown[r] : "—"}
                    </td>
                  ))}
                  <td className="py-3 px-4 text-right font-bold text-lg">
                    {entry.total}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
