import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { LogOut, MapPin, Trash2, User } from "lucide-react";
import { getAddresses } from "@/lib/server-api";
import { getSession } from "@/lib/session";
import type { Address } from "@/lib/types";
import { deleteAddressAction, logoutAction } from "@/app/actions";
import { AddressForm } from "@/components/address-form";
import { ChangePasswordForm, UpdateProfileForm } from "./profile-forms";

export const metadata: Metadata = {
  title: "My Profile | FreshCart",
  description: "Manage your FreshCart profile, password and saved delivery addresses.",
};

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const { edit } = await searchParams;
  const session = await getSession();
  if (!session) redirect("/login?callbackUrl=/profile");

  let addresses: Address[] = [];
  try {
    addresses = await getAddresses(session.token);
  } catch {
    addresses = [];
  }
  const editing = edit ? addresses.find((a) => a._id === edit) : undefined;

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-3xl font-bold text-slate-900">
          <User className="text-green-600" /> My Profile
        </h1>
        <form action={logoutAction}>
          <button type="submit" className="inline-flex items-center gap-2 rounded-lg border border-red-300 px-4 py-2 font-semibold text-red-600 hover:bg-red-50">
            <LogOut size={16} /> Log Out
          </button>
        </form>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6" aria-labelledby="account-heading">
          <h2 id="account-heading" className="mb-4 text-xl font-bold text-slate-900">Account Details</h2>
          <p className="mb-4 text-sm text-slate-500">Signed in as {session.user.email}</p>
          <UpdateProfileForm name={session.user.name} email={session.user.email} />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6" aria-labelledby="password-heading">
          <h2 id="password-heading" className="mb-4 text-xl font-bold text-slate-900">Change Password</h2>
          <ChangePasswordForm />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2" aria-labelledby="addresses-heading">
          <h2 id="addresses-heading" className="mb-4 flex items-center gap-2 text-xl font-bold text-slate-900">
            <MapPin className="text-green-600" /> Saved Addresses
          </h2>
          {addresses.length === 0 ? (
            <p className="mb-6 text-slate-500">You have no saved addresses yet. Add one below to check out faster.</p>
          ) : (
            <ul className="mb-8 grid gap-4 md:grid-cols-2">
              {addresses.map((a) => (
                <li key={a._id} className="rounded-xl border border-slate-200 p-4">
                  <p className="font-semibold text-slate-900">{a.name}</p>
                  <p className="text-sm text-slate-600">{a.details}, {a.city}</p>
                  <p className="text-sm text-slate-500">{a.phone}</p>
                  <div className="mt-3 flex gap-2">
                    <Link href={`/profile?edit=${a._id}`} className="rounded-lg border border-green-600 px-3 py-1.5 text-sm font-semibold text-green-700 hover:bg-green-50">
                      Edit
                    </Link>
                    <form action={deleteAddressAction.bind(null, a._id)}>
                      <button type="submit" aria-label={`Delete address ${a.name}`} className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-3 py-1.5 text-sm font-semibold text-red-600 hover:bg-red-50">
                        <Trash2 size={14} /> Delete
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <h3 className="mb-3 font-bold text-slate-900">{editing ? `Edit “${editing.name}”` : "Add a New Address"}</h3>
          <AddressForm key={editing?._id ?? "new"} address={editing} />
          {editing && (
            <Link href="/profile" className="mt-3 inline-block text-sm font-semibold text-green-700 hover:underline">
              Cancel editing
            </Link>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2" aria-label="Quick links">
          <h2 className="mb-3 text-xl font-bold text-slate-900">Quick Links</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/orders" className="rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700">My Orders</Link>
            <Link href="/wishlist" className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">My Wishlist</Link>
            <Link href="/cart" className="rounded-lg border border-slate-300 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">My Cart</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
