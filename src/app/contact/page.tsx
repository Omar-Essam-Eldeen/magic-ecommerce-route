import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact Us | FreshCart",
  description: "Get in touch with the FreshCart support team by phone, email or the contact form. We reply within one business day.",
};

const cards = [
  { icon: MapPin, title: "Our Office", lines: ["12 Nile Corniche Street", "Garden City, Cairo, Egypt"] },
  { icon: Phone, title: "Call Us", lines: ["+20 100 123 4567", "Sat–Thu, 9 AM – 10 PM"] },
  { icon: Mail, title: "Email Us", lines: ["support@freshcart.example", "We reply within 1 business day"] },
  { icon: Clock, title: "Working Hours", lines: ["Saturday – Thursday: 9 AM – 10 PM", "Friday: 2 PM – 10 PM"] },
];

export default function ContactPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10">
      <h1 className="mb-2 text-3xl font-bold text-slate-900">Contact Us</h1>
      <p className="mb-8 text-slate-500">Questions about an order, delivery or a product? We are happy to help.</p>

      <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Contact details">
        {cards.map(({ icon: Icon, title, lines }) => (
          <article key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
            <Icon className="mb-3 text-green-600" size={28} aria-hidden />
            <h2 className="mb-1 font-bold text-slate-900">{title}</h2>
            {lines.map((l) => (
              <p key={l} className="text-sm text-slate-600">{l}</p>
            ))}
          </article>
        ))}
      </section>

      <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6" aria-label="Send us a message">
        <h2 className="mb-4 text-xl font-bold text-slate-900">Send a Message</h2>
        <ContactForm />
      </section>
    </main>
  );
}
