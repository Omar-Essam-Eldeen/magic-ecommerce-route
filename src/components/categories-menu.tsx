"use client";

import Link from "next/link";
import { ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Category } from "@/lib/types";

export function CategoriesMenu({ categories }: { categories: Category[] }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-[15px] font-medium text-gray-800 transition hover:text-green-700 focus-visible:outline-2 focus-visible:outline-green-600">
        Categories <ChevronDown className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuItem render={<Link href="/categories" />}>All Categories</DropdownMenuItem>
        {categories.map((c) => (
          <DropdownMenuItem key={c._id} render={<Link href={`/categories/${c._id}`} />}>
            {c.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default CategoriesMenu;
