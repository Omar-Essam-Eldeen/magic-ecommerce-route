"use client";

import type { ReactNode } from "react";

/**
 * Plain GET form wrapper. With autoSubmit, any change submits immediately
 * (progressive enhancement: without JS the explicit submit button still works).
 */
export function FilterForm({
  action,
  children,
  className,
  autoSubmit = true,
  ariaLabel,
}: {
  action: string;
  children: ReactNode;
  className?: string;
  autoSubmit?: boolean;
  ariaLabel?: string;
}) {
  return (
    <form
      method="get"
      action={action}
      className={className}
      aria-label={ariaLabel}
      onChange={
        autoSubmit
          ? (e) => {
              e.currentTarget.requestSubmit();
            }
          : undefined
      }
    >
      {children}
    </form>
  );
}

export default FilterForm;
