"use client";

import { useActionState, useState } from "react";
import { Star } from "lucide-react";
import { createReviewAction, updateReviewAction } from "@/app/actions";
import type { Review } from "@/lib/types";
import { cn } from "@/lib/utils";

type State = { error?: string; success?: string };

function RatingPicker({ defaultValue = 5 }: { defaultValue?: number }) {
  const [rating, setRating] = useState(defaultValue);
  return (
    <fieldset>
      <legend className="mb-1 text-sm font-medium text-gray-700">Your rating</legend>
      <input type="hidden" name="rating" value={rating} />
      <span className="flex gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={rating === i}
            aria-label={`${i} star${i > 1 ? "s" : ""}`}
            onClick={() => setRating(i)}
            className="rounded p-0.5 focus-visible:outline-2 focus-visible:outline-green-600"
          >
            <Star className={cn("size-6", i <= rating ? "fill-amber-400 text-amber-400" : "fill-gray-200 text-gray-300")} />
          </button>
        ))}
      </span>
    </fieldset>
  );
}

export function ReviewForm({ productId }: { productId: string }) {
  const [state, formAction, pending] = useActionState<State, FormData>(createReviewAction, {});
  return (
    <form action={formAction} className="space-y-3 rounded-xl border border-gray-200 bg-white p-4">
      <h3 className="font-bold text-gray-900">Write a review</h3>
      <input type="hidden" name="productId" value={productId} />
      <RatingPicker />
      <div>
        <label htmlFor="review-text" className="mb-1 block text-sm font-medium text-gray-700">
          Your review
        </label>
        <textarea
          id="review-text"
          name="review"
          required
          rows={3}
          placeholder="Share your experience with this product…"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-green-600"
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-sm font-medium text-green-700">
          {state.success}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-10 items-center rounded-lg bg-green-600 px-5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-60"
      >
        {pending ? "Posting…" : "Post Review"}
      </button>
    </form>
  );
}

export function EditReviewForm({ review }: { review: Review }) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState<State, FormData>(updateReviewAction, {});
  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-sm font-medium text-green-700 hover:underline focus-visible:outline-2 focus-visible:outline-green-600"
      >
        Edit
      </button>
    );
  }
  return (
    <form action={formAction} className="mt-2 space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
      <input type="hidden" name="id" value={review._id} />
      <input type="hidden" name="productId" value={review.product} />
      <RatingPicker defaultValue={review.rating} />
      <label htmlFor={`edit-review-${review._id}`} className="sr-only">
        Edit your review
      </label>
      <textarea
        id={`edit-review-${review._id}`}
        name="review"
        required
        rows={3}
        defaultValue={review.review}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-green-600"
      />
      {state.error && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {state.error}
        </p>
      )}
      {state.success && (
        <p role="status" className="text-sm font-medium text-green-700">
          {state.success}
        </p>
      )}
      <span className="flex gap-2">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-9 items-center rounded-lg bg-green-600 px-4 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="inline-flex h-9 items-center rounded-lg border border-gray-300 px-4 text-sm font-medium text-gray-700 hover:border-gray-400"
        >
          Cancel
        </button>
      </span>
    </form>
  );
}
