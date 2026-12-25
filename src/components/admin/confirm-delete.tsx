"use client";

import { useState } from "react";

/** Two step delete: the first click asks for confirmation. */
export function ConfirmDelete({ action, id, label = "Delete" }: { action: (fd: FormData) => Promise<void>; id: string; label?: string }) {
  const [armed, setArmed] = useState(false);
  if (!armed) {
    return (
      <button type="button" onClick={() => setArmed(true)} className="min-h-11 border border-[#9a3b2f]/40 px-4 button-sm text-[#9a3b2f] hover:border-[#9a3b2f]">
        {label}
      </button>
    );
  }
  return (
    <form action={action} className="flex items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <span className="body-6">This cannot be undone.</span>
      <button type="submit" className="min-h-11 bg-[#9a3b2f] px-4 button-sm text-chalk">
        Confirm delete
      </button>
      <button type="button" onClick={() => setArmed(false)} className="min-h-11 px-2 button-sm text-ink-soft hover:text-graphite">
        Cancel
      </button>
    </form>
  );
}
