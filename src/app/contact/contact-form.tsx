"use client";

import { useActionState } from "react";
import { contactAction } from "@/app/actions";
import { SubmitButton } from "@/components/submit-button";

type ActionState = { error?: string; success?: string };

const inputCls =
  "w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100";
const labelCls = "mb-1 block text-sm font-semibold text-slate-700";

export function ContactForm() {
  const [state, formAction] = useActionState<ActionState, FormData>(contactAction, {});
  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className={labelCls}>Your name</label>
          <input id="contact-name" name="name" required autoComplete="name" className={inputCls} />
        </div>
        <div>
          <label htmlFor="contact-email" className={labelCls}>Email address</label>
          <input id="contact-email" name="email" type="email" required autoComplete="email" className={inputCls} />
        </div>
      </div>
      <div>
        <label htmlFor="contact-subject" className={labelCls}>Subject</label>
        <select id="contact-subject" name="subject" required className={inputCls} defaultValue="Order question">
          <option>Order question</option>
          <option>Delivery issue</option>
          <option>Returns &amp; refunds</option>
          <option>Product question</option>
          <option>Other</option>
        </select>
      </div>
      <div>
        <label htmlFor="contact-message" className={labelCls}>Message</label>
        <textarea id="contact-message" name="message" required rows={5} placeholder="How can we help?" className={inputCls} />
      </div>
      {state.error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      {state.success && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-700">{state.success}</p>}
      <SubmitButton>Send Message</SubmitButton>
    </form>
  );
}
