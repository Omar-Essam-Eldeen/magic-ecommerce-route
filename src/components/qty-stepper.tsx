"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { updateCartAction } from "@/app/actions";
import { cn } from "@/lib/utils";

const btnCls =
  "inline-flex size-9 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-700 transition hover:border-green-600 hover:text-green-700 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-green-600";

/**
 * Two modes:
 * - Add mode (no productId): local state + hidden input named `name` (default "count"),
 *   meant to sit inside an addToCartAction form on the product page.
 * - Cart mode (productId given): +/- submit updateCartAction(productId, newCount) via bound forms.
 */
export function QtyStepper({
  productId,
  count,
  defaultValue = 1,
  min = 1,
  max = 99,
  name = "count",
  className,
}: {
  productId?: string;
  count?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  name?: string;
  className?: string;
}) {
  const [value, setValue] = useState(defaultValue);

  if (productId) {
    const current = count ?? 1;
    return (
      <span className={cn("inline-flex items-center gap-1", className)}>
        <form action={updateCartAction.bind(null, productId, Math.max(min, current - 1))}>
          <button type="submit" className={btnCls} disabled={current <= min} aria-label="Decrease quantity">
            <Minus className="size-4" />
          </button>
        </form>
        <span className="min-w-8 text-center text-sm font-semibold" aria-label={`Quantity ${current}`}>
          {current}
        </span>
        <form action={updateCartAction.bind(null, productId, Math.min(max, current + 1))}>
          <button type="submit" className={btnCls} disabled={current >= max} aria-label="Increase quantity">
            <Plus className="size-4" />
          </button>
        </form>
      </span>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      <button
        type="button"
        className={btnCls}
        disabled={value <= min}
        onClick={() => setValue((v) => Math.max(min, v - 1))}
        aria-label="Decrease quantity"
      >
        <Minus className="size-4" />
      </button>
      <input type="hidden" name={name} value={value} />
      <span className="min-w-8 text-center text-sm font-semibold" aria-live="polite" aria-label={`Quantity ${value}`}>
        {value}
      </span>
      <button
        type="button"
        className={btnCls}
        disabled={value >= max}
        onClick={() => setValue((v) => Math.min(max, v + 1))}
        aria-label="Increase quantity"
      >
        <Plus className="size-4" />
      </button>
    </span>
  );
}

export default QtyStepper;
