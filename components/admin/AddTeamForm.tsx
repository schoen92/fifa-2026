"use client";

import { useActionState } from "react";
import { createTeam } from "@/app/admin/actions";

type State = { error?: string; ok?: boolean } | undefined;

export function AddTeamForm() {
  const [state, formAction, pending] = useActionState<State, FormData>(
    async (_prev, formData) => createTeam(formData),
    undefined
  );

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <label className="flex flex-col text-xs font-medium gap-1">
        Team name
        <input
          name="name"
          required
          maxLength={60}
          placeholder="e.g. Brazil"
          className="border border-black/15 rounded px-2 py-1.5 text-sm"
        />
      </label>
      <label className="flex flex-col text-xs font-medium gap-1">
        Flag code (ISO-2)
        <input
          name="code"
          maxLength={3}
          placeholder="BR"
          className="border border-black/15 rounded px-2 py-1.5 text-sm w-20"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-pitch text-white px-3 py-1.5 text-sm font-semibold hover:bg-pitch-light transition-colors disabled:opacity-60"
      >
        {pending ? "Adding…" : "Add team"}
      </button>
      {state?.error && (
        <span className="text-red-600 text-xs font-medium">{state.error}</span>
      )}
    </form>
  );
}
