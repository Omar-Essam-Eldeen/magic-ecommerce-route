"use client";

import { useActionState } from "react";
import { changePasswordAction, updateProfileAction } from "@/app/actions";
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

export function UpdateProfileForm({ name, email, phone }: { name: string; email: string; phone?: string }) {
  const [state, formAction] = useActionState<ActionState, FormData>(updateProfileAction, {});
  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="profile-name" className={labelCls}>Full name</label>
        <input id="profile-name" name="name" required defaultValue={name} autoComplete="name" className={inputCls} />
      </div>
      <div>
        <label htmlFor="profile-email" className={labelCls}>Email address</label>
        <input id="profile-email" name="email" type="email" required defaultValue={email} autoComplete="email" className={inputCls} />
      </div>
      <div>
        <label htmlFor="profile-phone" className={labelCls}>Phone number</label>
        <input id="profile-phone" name="phone" type="tel" defaultValue={phone ?? ""} autoComplete="tel" placeholder="01xxxxxxxxx" className={inputCls} />
      </div>
      <Messages state={state} />
      <SubmitButton>Save Changes</SubmitButton>
    </form>
  );
}

export function ChangePasswordForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(changePasswordAction, {});
  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="current-password" className={labelCls}>Current password</label>
        <input id="current-password" name="currentPassword" type="password" required autoComplete="current-password" className={inputCls} />
      </div>
      <div>
        <label htmlFor="new-password" className={labelCls}>New password</label>
        <input id="new-password" name="password" type="password" required autoComplete="new-password" placeholder="At least 6 characters" className={inputCls} />
      </div>
      <div>
        <label htmlFor="confirm-password" className={labelCls}>Confirm new password</label>
        <input id="confirm-password" name="rePassword" type="password" required autoComplete="new-password" className={inputCls} />
      </div>
      <Messages state={state} />
      <SubmitButton>Change Password</SubmitButton>
    </form>
  );
}
