"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

const MESSAGES: Record<string, { type: "success" | "error" | "info"; text: string }> = {
  added: { type: "success", text: "Added to cart." },
  "cart-updated": { type: "success", text: "Cart updated." },
  "cart-cleared": { type: "success", text: "Cart cleared." },
  "coupon-applied": { type: "success", text: "Coupon applied successfully." },
  "wishlist-added": { type: "success", text: "Added to wishlist." },
  "wishlist-removed": { type: "success", text: "Removed from wishlist." },
  "compare-added": { type: "success", text: "Added to compare." },
  "compare-removed": { type: "success", text: "Removed from compare." },
  "order-placed": { type: "success", text: "Order placed successfully!" },
  "password-reset": {
    type: "success",
    text: "Password reset. You can now log in with your new password.",
  },
  "password-changed": { type: "success", text: "Password changed successfully." },
  "logged-out": { type: "success", text: "You have been logged out." },
  "address-saved": { type: "success", text: "Address saved." },
  "review-saved": { type: "success", text: "Thanks! Your review was posted." },
  "profile-updated": { type: "success", text: "Profile updated." },
  subscribed: { type: "success", text: "You are subscribed. Welcome to FreshCart!" },
  "message-sent": {
    type: "success",
    text: "Thanks! Your message was sent. We will reply soon.",
  },
  error: { type: "error", text: "Something went wrong. Please try again." },
};

function humanize(slug: string): string {
  const text = slug.replace(/-/g, " ").trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Reads ?msg=<slug> after a server-action redirect, shows a toast, then
 * strips the param from the URL. Rendered once in the root layout.
 */
export function FlashToast() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const msg = searchParams.get("msg");

  useEffect(() => {
    if (!msg) return;
    const entry = MESSAGES[msg];
    if (entry) {
      if (entry.type === "error") toast.error(entry.text);
      else if (entry.type === "info") toast.info(entry.text);
      else toast.success(entry.text);
    } else {
      toast.success(humanize(msg));
    }
    const next = new URLSearchParams(searchParams.toString());
    next.delete("msg");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [msg, pathname, router, searchParams]);

  return null;
}
