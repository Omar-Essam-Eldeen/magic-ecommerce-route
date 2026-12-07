"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { loginAction } from "@/app/actions";
import { SocialLoginButtons } from "@/components/social-login-buttons";
import { SubmitButton } from "@/components/submit-button";

type ActionState = { error?: string; success?: string };

const inputCls =
  "w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100";
const labelCls = "mb-1 block text-sm font-semibold text-slate-700";

export function LoginForm({ callbackUrl }: { callbackUrl?: string }) {
  const [state, formAction] = useActionState<ActionState, FormData>(loginAction, {});
  const [showPassword, setShowPassword] = useState(false);
  return (
    <>
      <SocialLoginButtons />
      <form action={formAction} className="space-y-4">
      {callbackUrl && <input type="hidden" name="callbackUrl" value={callbackUrl} />}
      <div>
        <label htmlFor="login-email" className={labelCls}>Email address</label>
        <input id="login-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={inputCls} />
      </div>
      <div>
        <label htmlFor="login-password" className={labelCls}>Password</label>
        <div className="relative">
          <input
            id="login-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="Your password"
            className={`${inputCls} pr-11`}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-500 hover:text-slate-700"
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>
      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-slate-600">
          <input type="checkbox" name="remember" className="accent-green-600" /> Remember me
        </label>
        <Link href="/forget-password" className="font-semibold text-green-700 hover:underline">
          Forgot password?
        </Link>
      </div>
      {state.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      {state.success && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{state.success}</p>}
      <SubmitButton className="w-full">Sign In</SubmitButton>
      <p className="text-center text-sm text-slate-600">
        New to FreshCart?{" "}
        <Link href="/signup" className="font-semibold text-green-700 hover:underline">Create an account</Link>
      </p>
      </form>
    </>
  );
}
