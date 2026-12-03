"use client";

import { useState } from "react";
import { useFormStatus } from "react-dom";

export function ConfirmButton({ label, confirmLabel }: { label: string; confirmLabel: string }) {
  const [confirming, setConfirming] = useState(false);
  const { pending } = useFormStatus();
  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-lg border border-red-300 px-4 py-2 font-semibold text-red-600 hover:bg-red-50"
      >
        {label}
      </button>
    );
  }
  return (
    <span className="flex items-center gap-2">
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
      >
        {pending ? "Clearing…" : confirmLabel}
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50"
      >
        Cancel
      </button>
    </span>
  );
}
