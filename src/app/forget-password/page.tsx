import type { Metadata } from "next";
import { ForgotEmailForm, ResetPasswordForm, VerifyCodeForm } from "./forget-forms";

export const metadata: Metadata = {
  title: "Reset Password | FreshCart",
  description: "Reset your FreshCart password with a verification code sent to your email.",
};

export default async function ForgetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ step?: string; email?: string }>;
}) {
  const { step, email } = await searchParams;
  // Worker A actions redirect with step=verify / step=reset; accept 2/3 too.
  const current =
    step === "verify" || step === "2" ? "2" : step === "reset" || step === "3" ? "3" : "1";

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-8">
        <h1 className="mb-2 text-3xl font-bold text-slate-900">Reset your password</h1>
        <ol className="mb-8 flex gap-2 text-sm" aria-label="Reset progress">
          {["Email", "Code", "New password"].map((label, i) => {
            const n = String(i + 1);
            const active = n === current;
            const done = Number(n) < Number(current);
            return (
              <li
                key={label}
                aria-current={active ? "step" : undefined}
                className={`flex-1 rounded-lg px-3 py-2 text-center font-semibold ${
                  active ? "bg-green-600 text-white" : done ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-500"
                }`}
              >
                {n}. {label}
              </li>
            );
          })}
        </ol>
        {current === "1" && <ForgotEmailForm />}
        {current === "2" && <VerifyCodeForm email={email ?? ""} />}
        {current === "3" && <ResetPasswordForm email={email ?? ""} />}
      </div>
    </main>
  );
}
