"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { signupAction } from "@/app/actions";
import { SocialLoginButtons } from "@/components/social-login-buttons";
import { SubmitButton } from "@/components/submit-button";

type ActionState = { error?: string; success?: string };

const inputCls =
  "w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100";
const labelCls = "mb-1 block text-sm font-semibold text-slate-700";

function strengthOf(pw: string): { score: number; label: string } {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  const labels = ["Very weak", "Weak", "Fair", "Good", "Strong", "Excellent"];
  return { score, label: labels[score] };
}

export function SignupForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(signupAction, {});
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { score, label } = strengthOf(password);
  const barColor = score <= 1 ? "bg-red-500" : score <= 3 ? "bg-amber-500" : "bg-green-600";

  return (
    <>
      <SocialLoginButtons />
      <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="signup-name" className={labelCls}>Full name</label>
        <input id="signup-name" name="name" required autoComplete="name" placeholder="Your name" className={inputCls} />
      </div>
      <div>
        <label htmlFor="signup-email" className={labelCls}>Email address</label>
        <input id="signup-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={inputCls} />
      </div>
      <div>
        <label htmlFor="signup-phone" className={labelCls}>Phone number</label>
        <input id="signup-phone" name="phone" type="tel" required autoComplete="tel" placeholder="01xxxxxxxxx" className={inputCls} />
      </div>
      <div>
        <label htmlFor="signup-password" className={labelCls}>Password</label>
        <div className="relative">
          <input
            id="signup-password"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="new-password"
            placeholder="At least 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
        {password && (
          <div className="mt-2" aria-live="polite">
            <div className="h-2 overflow-hidden rounded-full bg-slate-200">
              <div className={`h-full ${barColor} transition-all`} style={{ width: `${(score / 5) * 100}%` }} />
            </div>
            <p className="mt-1 text-xs text-slate-500">Password strength: {label}</p>
          </div>
        )}
      </div>
      <div>
        <label htmlFor="signup-repassword" className={labelCls}>Confirm password</label>
        <input id="signup-repassword" name="rePassword" type="password" required autoComplete="new-password" placeholder="Repeat your password" className={inputCls} />
      </div>
      <label className="flex items-start gap-2 text-sm text-slate-600">
        <input type="checkbox" name="terms" required className="mt-0.5 accent-green-600" />
        <span>
          I agree to the{" "}
          <Link href="/terms" className="font-semibold text-green-700 hover:underline">Terms of Service</Link>{" "}
          and{" "}
          <Link href="/privacy" className="font-semibold text-green-700 hover:underline">Privacy Policy</Link>.
        </span>
      </label>
      {state.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      {state.success && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{state.success}</p>}
      <SubmitButton className="w-full">Create Account</SubmitButton>
      <p className="text-center text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-green-700 hover:underline">Sign in</Link>
      </p>
      </form>
    </>
  );
}
