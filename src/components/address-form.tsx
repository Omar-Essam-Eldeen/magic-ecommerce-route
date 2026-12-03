"use client";

import { useActionState } from "react";
import { addAddressAction, updateAddressAction } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";
import type { Address } from "@/lib/types";

type ActionState = { error?: string; success?: string };

const inputCls =
  "w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100";
const labelCls = "mb-1 block text-sm font-semibold text-slate-700";

export function AddressForm({ address }: { address?: Address }) {
  const action = address ? updateAddressAction : addAddressAction;
  const [state, formAction] = useActionState<ActionState, FormData>(action, {});
  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      {address && <input type="hidden" name="id" value={address._id} />}
      <div>
        <label htmlFor={`addr-name-${address?._id ?? "new"}`} className={labelCls}>Address name</label>
        <input id={`addr-name-${address?._id ?? "new"}`} name="name" required defaultValue={address?.name ?? ""} placeholder="Home" className={inputCls} />
      </div>
      <div>
        <label htmlFor={`addr-city-${address?._id ?? "new"}`} className={labelCls}>City</label>
        <input id={`addr-city-${address?._id ?? "new"}`} name="city" required defaultValue={address?.city ?? ""} placeholder="Cairo" className={inputCls} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`addr-details-${address?._id ?? "new"}`} className={labelCls}>Address details</label>
        <input id={`addr-details-${address?._id ?? "new"}`} name="details" required defaultValue={address?.details ?? ""} placeholder="Street, building, apartment" className={inputCls} />
      </div>
      <div>
        <label htmlFor={`addr-phone-${address?._id ?? "new"}`} className={labelCls}>Phone</label>
        <input id={`addr-phone-${address?._id ?? "new"}`} name="phone" type="tel" required defaultValue={address?.phone ?? ""} placeholder="01xxxxxxxxx" className={inputCls} />
      </div>
      <div className="flex items-end">
        <SubmitButton>{address ? "Save Address" : "Add Address"}</SubmitButton>
      </div>
      {state.error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-green-700 sm:col-span-2">{state.success}</p>}
    </form>
  );
}
