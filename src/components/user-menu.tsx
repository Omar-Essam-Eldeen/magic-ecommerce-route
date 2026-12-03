"use client";

import Link from "next/link";
import { ChevronDown, LogOut, Package, User } from "lucide-react";
import { logoutAction } from "@/app/actions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function UserMenu({ name }: { name: string }) {
  const firstName = name.split(" ")[0] || name;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex h-10 items-center gap-1.5 rounded-full bg-green-600 px-4 text-sm font-semibold text-white transition hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-green-600">
        <User className="size-4" /> {firstName} <ChevronDown className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-52">
        <DropdownMenuItem render={<Link href="/profile" />}>
          <User className="size-4" /> My Profile
        </DropdownMenuItem>
        <DropdownMenuItem render={<Link href="/orders" />}>
          <Package className="size-4" /> My Orders
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-1.5 rounded-md px-1.5 py-1 text-sm text-red-600 transition hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-red-500"
          >
            <LogOut className="size-4" /> Log Out
          </button>
        </form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default UserMenu;
