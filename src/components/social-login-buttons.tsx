"use client";

import { toast } from "sonner";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45c-.28 1.48-1.12 2.73-2.38 3.57v2.97h3.86c2.26-2.09 3.56-5.16 3.56-8.73z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.86-2.97c-1.07.72-2.44 1.15-4.08 1.15-3.13 0-5.78-2.11-6.73-4.96H1.29v3.07C3.27 21.3 7.3 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.31c-.24-.72-.37-1.48-.37-2.31s.13-1.59.37-2.31V6.62H1.29C.47 8.23 0 10.05 0 12s.47 3.77 1.29 5.38l3.98-3.07z"
      />
      <path
        fill="#EA4335"
        d="M12 4.73c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.96 1.2 15.24 0 12 0 7.3 0 3.27 2.7 1.29 6.62l3.98 3.07C6.22 6.84 8.87 4.73 12 4.73z"
      />
    </svg>
  );
}

function FacebookMark() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path
        fill="#1877F2"
        d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.89v2.26h3.32l-.53 3.49h-2.8V24C19.61 23.09 24 18.1 24 12.07z"
      />
    </svg>
  );
}

// Visual-only social sign-in, matching the demo's login layout.
// The Route API only supports email + password, so a real Google/Facebook
// sign-in cannot be wired to it — clicking explains that honestly instead
// of pretending to work.
export function SocialLoginButtons() {
  const unavailable = (provider: string) =>
    toast.info(`${provider} sign-in is not available yet — the Route API only supports email and password.`);
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => unavailable("Google")}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <GoogleMark /> Google
        </button>
        <button
          type="button"
          onClick={() => unavailable("Facebook")}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <FacebookMark /> Facebook
        </button>
      </div>
      <div className="my-5 flex items-center gap-3 text-xs font-semibold tracking-wide text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        OR CONTINUE WITH EMAIL
        <span className="h-px flex-1 bg-slate-200" />
      </div>
    </div>
  );
}
