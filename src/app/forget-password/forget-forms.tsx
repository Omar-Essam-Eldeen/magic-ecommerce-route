"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { forgotAction, resetPasswordAction, verifyCodeAction } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";

type ActionState = { error?: string; success?: string };

const inputCls =
  "w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100";
const labelCls = "mb-1 block text-sm font-semibold text-slate-700";

function Messages({ state }: { state: ActionState }) {
  return (
    <>
      {state.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      {state.success && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{state.success}</p>}
    </>
  );
}

export function ForgotEmailForm() {
  // forgotAction redirects to ?step=verify&email=… on success.
  const [state, formAction] = useActionState<ActionState, FormData>(forgotAction, {});
  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="forgot-email" className={labelCls}>Email address</label>
        <input id="forgot-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={inputCls} />
      </div>
      <Messages state={state} />
      <SubmitButton className="w-full">Send Reset Code</SubmitButton>
      <p className="text-center text-sm text-slate-600">
        Remembered it? <Link href="/login" className="font-semibold text-green-700 hover:underline">Back to sign in</Link>
      </p>
    </form>
  );
}

export function VerifyCodeForm({ email }: { email: string }) {
  const router = useRouter();
  const [state, formAction] = useActionState<ActionState, FormData>(verifyCodeAction, {});
  useEffect(() => {
    if (state.success) router.push(`/forget-password?step=reset&email=${encodeURIComponent(email)}`);
  }, [state.success, router, email]);
  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="email" value={email} />
      <p className="text-sm text-slate-600">
        We sent a 6-digit code to <strong>{email || "your email"}</strong>. Enter it below.
      </p>
      <div>
        <label htmlFor="reset-code" className={labelCls}>Reset code</label>
        <input id="reset-code" name="resetCode" required inputMode="numeric" autoComplete="one-time-code" placeholder="123456" className={inputCls} />
      </div>
      <Messages state={state} />
      <SubmitButton className="w-full">Verify Code</SubmitButton>
      <p className="text-center text-sm text-slate-600">
        Wrong email? <Link href="/forget-password" className="font-semibold text-green-700 hover:underline">Start over</Link>
      </p>
    </form>
  );
}

export function ResetPasswordForm({ email }: { email: string }) {
  const router = useRouter();
  const [state, formAction] = useActionState<ActionState, FormData>(resetPasswordAction, {});
  useEffect(() => {
    if (state.success) router.push("/login");
  }, [state.success, router]);
  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="email" value={email} />
      <div>
        <label htmlFor="new-password" className={labelCls}>New password</label>
        <input id="new-password" name="newPassword" type="password" required autoComplete="new-password" placeholder="At least 6 characters" className={inputCls} />
      </div>
      <div>
        <label htmlFor="confirm-password" className={labelCls}>Confirm new password</label>
        <input id="confirm-password" name="rePassword" type="password" required autoComplete="new-password" placeholder="Repeat your new password" className={inputCls} />
      </div>
      <Messages state={state} />
      <SubmitButton className="w-full">Reset Password</SubmitButton>
    </form>
  );
}
