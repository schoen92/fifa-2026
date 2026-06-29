"use client";

import { useActionState } from "react";
import { joinAction, type JoinState } from "@/app/join/actions";

export function JoinForm() {
  const [state, formAction, pending] = useActionState<JoinState, FormData>(
    joinAction,
    undefined
  );

  return (
    <form action={formAction} className="card p-6 sm:p-8 w-full max-w-sm flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold">Join the Pick&apos;em</h1>
        <p className="text-sm text-muted mt-1">
          Enter the group passcode and your name to make picks. First time
          using a name creates your spot &mdash; returning? use the same name
          and PIN.
        </p>
      </div>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Group passcode
        <input
          name="passcode"
          type="password"
          required
          autoComplete="off"
          className="rounded-md border border-black/10 px-3 py-2 text-base focus:outline-2 focus:outline-pitch"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        Your name
        <input
          name="name"
          type="text"
          required
          maxLength={40}
          autoComplete="name"
          placeholder="e.g. Jason"
          className="rounded-md border border-black/10 px-3 py-2 text-base focus:outline-2 focus:outline-pitch"
        />
      </label>

      <label className="flex flex-col gap-1 text-sm font-medium">
        4-digit PIN
        <input
          name="pin"
          type="password"
          inputMode="numeric"
          pattern="\d{4}"
          maxLength={4}
          required
          placeholder="••••"
          autoComplete="off"
          className="rounded-md border border-black/10 px-3 py-2 text-base tracking-widest focus:outline-2 focus:outline-pitch"
        />
        <span className="text-xs text-muted font-normal">
          Pick any 4 digits. You&apos;ll need this PIN to get back to your
          picks later.
        </span>
      </label>

      {state?.error && (
        <p className="text-sm text-red-600 font-medium" role="alert">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-md bg-pitch px-4 py-2.5 text-white font-semibold hover:bg-pitch-light transition-colors disabled:opacity-60"
      >
        {pending ? "Joining…" : "Join / Log in"}
      </button>
    </form>
  );
}
