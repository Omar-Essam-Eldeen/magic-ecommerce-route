"use client";

import { useActionState } from "react";
import { applyCouponAction } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";

type ActionState = { error?: string; success?: string };

export function CouponForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(applyCouponAction, {});
  return (
    <form action={formAction} className="mb-4">
      <label htmlFor="coupon" className="mb-1 block text-sm font-semibold text-slate-700">
        Coupon code
      </label>
      <div className="flex gap-2">
        <input
          id="coupon"
          name="couponName"
          type="text"
          placeholder="e.g. FRESH25"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
        />
        <SubmitButton>Apply</SubmitButton>
      </div>
      {state.error && <p role="alert" className="mt-2 text-sm text-red-600">{state.error}</p>}
      {state.success && <p role="status" className="mt-2 text-sm text-green-700">{state.success}</p>}
    </form>
  );
}
