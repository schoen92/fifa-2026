import Link from "next/link";
import { getSession } from "@/lib/session";
import { logoutAction } from "@/app/actions";

export async function Header() {
  const session = await getSession();

  return (
    <header className="border-b border-white/10 bg-pitch-dark/60 backdrop-blur-sm sticky top-0 z-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href={session ? "/bracket" : "/join"} className="flex items-center gap-2 shrink-0">
          <span className="text-2xl">⚽</span>
          <span className="font-bold text-lg tracking-tight text-white">
            WC26 Pick&apos;em
          </span>
        </Link>

        {session && (
          <nav className="flex items-center gap-1 sm:gap-3 text-sm font-medium">
            <Link
              href="/bracket"
              className="px-2 sm:px-3 py-2 rounded-md text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              Bracket
            </Link>
            <Link
              href="/leaderboard"
              className="px-2 sm:px-3 py-2 rounded-md text-white/80 hover:text-white hover:bg-white/10 transition-colors"
            >
              Leaderboard
            </Link>
            {session.isAdmin && (
              <Link
                href="/admin"
                className="px-2 sm:px-3 py-2 rounded-md text-gold hover:text-white hover:bg-white/10 transition-colors"
              >
                Admin
              </Link>
            )}
            <span className="hidden sm:inline text-white/40 px-1">|</span>
            <span className="hidden sm:inline text-white/70 px-1">
              {session.name}
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="px-2 sm:px-3 py-2 rounded-md text-white/60 hover:text-white hover:bg-white/10 transition-colors"
              >
                Log out
              </button>
            </form>
          </nav>
        )}
      </div>
    </header>
  );
}
