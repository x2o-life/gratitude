"use client";

import { AnimatePresence } from "framer-motion";
import { MessageSquareHeart, Plus, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  DotBackdrop,
  MonoLabel,
  PillButton,
  SerifTitle,
  Sparkle,
} from "@/components/home/kit";
import AddReviewDialog from "@/components/reviews/add-review-dialog";
import ReviewCard from "@/components/reviews/review-card";
import { SEED_REVIEWS } from "@/lib/reviews/mock";
import { cn } from "@/lib/utils";
import { selectReviews, useReviewsStore } from "@/stores/reviews-store";

const ALL = "all";

function matches(text: string, query: string) {
  return text.toLowerCase().includes(query);
}

export default function ReviewsBoard() {
  const added = useReviewsStore(selectReviews);
  const [adding, setAdding] = useState(false);
  const [brand, setBrand] = useState<string>(ALL);
  const [query, setQuery] = useState("");

  // localStorage is browser-only, so load saved reviews after mount.
  useEffect(() => {
    useReviewsStore.persist.rehydrate();
  }, []);

  const reviews = useMemo(() => [...added, ...SEED_REVIEWS], [added]);

  const brands = useMemo(() => {
    const counts = new Map<string, number>();
    for (const review of reviews) {
      counts.set(review.brand, (counts.get(review.brand) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name]) => name);
  }, [reviews]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reviews.filter(
      (review) =>
        (brand === ALL || review.brand === brand) &&
        (!q ||
          matches(review.text, q) ||
          matches(review.brand, q) ||
          matches(review.serverName, q) ||
          matches(review.reviewerName, q)),
    );
  }, [reviews, brand, query]);

  const filtered = brand !== ALL || query.trim() !== "";

  return (
    <main className="relative w-full overflow-x-clip pt-28 pb-24 md:pt-36">
      <DotBackdrop className="h-[520px]" />

      <div className="relative mx-auto w-full max-w-6xl px-4 md:px-6">
        <section className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <MonoLabel>The gratitude board</MonoLabel>
            <SerifTitle
              as="h1"
              className="mt-3 text-6xl md:text-8xl [&_em]:text-pass-strong"
            >
              Thanks, <em>out loud</em>
            </SerifTitle>
            <p className="mt-4 max-w-lg text-lg text-muted-foreground">
              Real notes from people about the brands they love and the people
              who served them.
            </p>
          </div>
          <PillButton
            accent="var(--pass)"
            icon={<Plus />}
            onClick={() => setAdding(true)}
            className="self-start md:self-auto"
          >
            Add a review
          </PillButton>
        </section>

        <section
          aria-label="Filter reviews"
          className="mt-10 flex flex-col gap-4 md:mt-14"
        >
          <label className="relative block md:max-w-sm">
            <span className="sr-only">Search reviews</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search brands, people, words"
              className="h-11 w-full rounded-full border-2 border-ink/15 bg-white pr-4 pl-10 text-sm outline-none transition-colors focus:border-ink"
            />
          </label>

          {/* Scrolls sideways on phones rather than wrapping into a wall of chips. */}
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            {[ALL, ...brands].map((name) => {
              const active = brand === name;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setBrand(name)}
                  className={cn(
                    "shrink-0 cursor-pointer rounded-full border-2 px-4 py-1.5 text-sm transition-colors",
                    active
                      ? "border-ink bg-ink text-white"
                      : "border-ink/15 bg-white hover:border-ink",
                  )}
                >
                  {name === ALL ? "All brands" : name}
                </button>
              );
            })}
          </div>

          <MonoLabel>
            {visible.length} {visible.length === 1 ? "review" : "reviews"}
            {filtered && ` of ${reviews.length}`}
          </MonoLabel>
        </section>

        {visible.length > 0 ? (
          <section
            aria-label="Reviews"
            className="mt-6 columns-1 gap-5 sm:columns-2 lg:columns-3"
          >
            <AnimatePresence initial={false}>
              {visible.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </AnimatePresence>
          </section>
        ) : (
          <div className="sticker mt-6 flex flex-col items-center rounded-3xl bg-white px-6 py-14 text-center">
            <MessageSquareHeart className="size-8" />
            <p className="mt-4 font-serif text-3xl">Nothing here yet</p>
            <p className="mt-2 max-w-sm text-muted-foreground text-sm">
              No reviews match that. Try another brand or search, or be the
              first to say thanks.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setBrand(ALL);
                  setQuery("");
                }}
                className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border-2 border-ink bg-white px-5 text-sm"
              >
                <X className="size-4" /> Clear filters
              </button>
              <PillButton
                accent="var(--pass)"
                icon={<Sparkle className="size-4" />}
                onClick={() => setAdding(true)}
              >
                Add a review
              </PillButton>
            </div>
          </div>
        )}
      </div>

      <AddReviewDialog
        open={adding}
        onOpenChange={setAdding}
        brands={brands}
        onAdded={() => {
          setBrand(ALL);
          setQuery("");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </main>
  );
}
