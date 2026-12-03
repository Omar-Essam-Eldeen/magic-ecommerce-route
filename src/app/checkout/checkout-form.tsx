"use client";

import { startTransition, useActionState, useState } from "react";
import { checkoutCardAction, checkoutCashAction } from "@/app/actions";
import { useFormStatus } from "react-dom";
import type { Address } from "@/lib/types";

type ActionState = { error?: string; success?: string };

const inputCls =
  "w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100";
const labelCls = "mb-1 block text-sm font-semibold text-slate-700";

function PlaceOrderButton({ method }: { method: "cash" | "card" }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:opacity-50"
    >
      {pending ? "Placing order…" : method === "cash" ? "Place Order (Cash on Delivery)" : "Pay with Card"}
    </button>
  );
}

export function CheckoutForm({ addresses }: { addresses: Address[] }) {
  const [cashState, cashDispatch] = useActionState<ActionState, FormData>(checkoutCashAction, {});
  const [cardState, cardDispatch] = useActionState<ActionState, FormData>(checkoutCardAction, {});
  const [method, setMethod] = useState<"cash" | "card">("cash");
  const [addressId, setAddressId] = useState<string>(addresses[0]?._id ?? "new");
  const state = method === "cash" ? cashState : cardState;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("paymentMethod", method);
    // "new" is a UI sentinel — the action expects no addressId for a fresh address.
    if (addressId === "new") fd.delete("addressId");
    startTransition(() => {
      if (method === "cash") cashDispatch(fd);
      else cardDispatch(fd);
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <fieldset>
        <legend className="mb-3 text-lg font-bold text-slate-900">Delivery Address</legend>
        <div className="space-y-3">
          {addresses.map((a) => (
            <label key={a._id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 hover:border-green-500">
              <input
                type="radio"
                name="addressId"
                value={a._id}
                checked={addressId === a._id}
                onChange={() => setAddressId(a._id)}
                className="mt-1 accent-green-600"
              />
              <span>
                <span className="font-semibold text-slate-900">{a.name}</span>
                <span className="block text-sm text-slate-600">{a.details}, {a.city}</span>
                <span className="block text-sm text-slate-500">{a.phone}</span>
              </span>
            </label>
          ))}
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 hover:border-green-500">
            <input
              type="radio"
              name="addressId"
              value="new"
              checked={addressId === "new"}
              onChange={() => setAddressId("new")}
              className="mt-1 accent-green-600"
            />
            <span className="font-semibold text-slate-900">Use a new address</span>
          </label>
        </div>
        {addressId === "new" && (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="co-name" className={labelCls}>Address name</label>
              <input id="co-name" name="name" required placeholder="Home" className={inputCls} />
            </div>
            <div>
              <label htmlFor="co-city" className={labelCls}>City</label>
              <input id="co-city" name="city" required placeholder="Cairo" className={inputCls} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="co-details" className={labelCls}>Address details</label>
              <input id="co-details" name="details" required placeholder="Street, building, apartment" className={inputCls} />
            </div>
            <div>
              <label htmlFor="co-phone" className={labelCls}>Phone</label>
              <input id="co-phone" name="phone" type="tel" required placeholder="01xxxxxxxxx" className={inputCls} />
            </div>
          </div>
        )}
      </fieldset>

      <fieldset>
        <legend className="mb-3 text-lg font-bold text-slate-900">Payment Method</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 hover:border-green-500">
            <input type="radio" name="method" value="cash" checked={method === "cash"} onChange={() => setMethod("cash")} className="mt-1 accent-green-600" />
            <span>
              <span className="font-semibold text-slate-900">Cash on Delivery</span>
              <span className="block text-sm text-slate-500">Pay when your order arrives.</span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 hover:border-green-500">
            <input type="radio" name="method" value="card" checked={method === "card"} onChange={() => setMethod("card")} className="mt-1 accent-green-600" />
            <span>
              <span className="font-semibold text-slate-900">Credit / Debit Card</span>
              <span className="block text-sm text-slate-500">Pay securely online via Stripe.</span>
            </span>
          </label>
        </div>
      </fieldset>

      {state.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      {state.success && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{state.success}</p>}
      <PlaceOrderButton method={method} />
    </form>
  );
}
