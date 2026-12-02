import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { NewReview, Review } from "@/lib/reviews/types";

/** Thrown when the browser has no room left to save a review. */
export class ReviewStorageFullError extends Error {}

type ReviewsStore = {
  /** Reviews added in this browser, newest first. Seed reviews live in `@/lib/reviews/mock`. */
  reviews: Review[];
  addReview: (review: NewReview) => Review;
};

/*
 * No backend yet: reviews persist in localStorage. Hydration is skipped on
 * the server and triggered by the board after mount (see ReviewsBoard).
 */
export const useReviewsStore = create<ReviewsStore>()(
  persist(
    (set, get) => ({
      reviews: [],
      addReview: (input) => {
        const review: Review = {
          ...input,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        };
        const previous = get().reviews;
        try {
          set({ reviews: [review, ...previous] });
        } catch (error) {
          set({ reviews: previous });
          if (
            error instanceof DOMException &&
            error.name === "QuotaExceededError"
          ) {
            throw new ReviewStorageFullError(
              "Your browser is out of space for reviews. Try fewer or smaller photos and videos.",
            );
          }
          throw error;
        }
        return review;
      },
    }),
    {
      name: "gratitude-reviews",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (store) => ({ reviews: store.reviews }),
      skipHydration: true,
    },
  ),
);

export const selectReviews = (store: ReviewsStore) => store.reviews;
export const selectAddReview = (store: ReviewsStore) => store.addReview;
