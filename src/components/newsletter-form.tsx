"use client";

import { useActionState } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { newsletterAction } from "@/app/actions";

type State = { error?: string; success?: string };

export function NewsletterForm() {
  const [state, formAction, pending] = useActionState<State, FormData>(newsletterAction, {});
  return (
    <form action={formAction} className="mx-auto w-full max-w-md">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <div className="flex overflow-hidden rounded-full bg-white shadow">
        <span className="flex items-center pl-4 text-gray-400">
          <Mail className="size-4" />
        </span>
        <input
          id="newsletter-email"
          type="email"
          name="email"
          required
          placeholder="Enter your email"
          className="min-w-0 flex-1 px-2 py-3 text-sm text-gray-900 outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="shrink-0 bg-green-700 px-5 text-sm font-semibold text-white transition hover:bg-green-800 disabled:opacity-60"
        >
          {pending ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      {state.error && (
        <p role="alert" className="mt-2 text-sm font-medium text-red-100">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-white">
          <CheckCircle2 className="size-4" /> {state.success}
        </p>
      )}
    </form>
  );
}

export default NewsletterForm;
