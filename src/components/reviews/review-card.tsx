"use client";

import { motion } from "framer-motion";
import { Play } from "lucide-react";
import { useState } from "react";
import MediaLightbox from "@/components/reviews/media-lightbox";
import { formatReviewDate } from "@/lib/reviews/format";
import type { Review, ReviewMedia } from "@/lib/reviews/types";
import { cn } from "@/lib/utils";

const SHOWN_MEDIA = 4;

function MediaThumb({
  item,
  onOpen,
  more,
  className,
}: {
  item: ReviewMedia;
  onOpen: () => void;
  /** Hidden items past this one, shown as "+N". */
  more?: number;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={more ? `Show ${more} more` : `Open ${item.kind}`}
      className={cn(
        "group/thumb relative block cursor-zoom-in overflow-hidden rounded-xl border-2 border-ink bg-muted outline-none focus-visible:ring-4 focus-visible:ring-ring/40",
        className,
      )}
    >
      {item.kind === "video" ? (
        <>
          <video
            src={item.src}
            muted
            playsInline
            preload="metadata"
            className="size-full object-cover"
          />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex size-10 items-center justify-center rounded-full border-2 border-ink bg-white">
              <Play className="size-4 fill-ink" />
            </span>
          </span>
        </>
      ) : (
        // biome-ignore lint/performance/noImgElement: data URLs, nothing for next/image to optimise
        <img
          src={item.src}
          alt={item.alt ?? ""}
          loading="lazy"
          className="size-full object-cover transition-transform duration-300 group-hover/thumb:scale-105"
        />
      )}
      {more ? (
        <span className="absolute inset-0 flex items-center justify-center bg-ink/60 font-serif text-3xl text-white">
          +{more}
        </span>
      ) : null}
    </button>
  );
}

export default function ReviewCard({ review }: { review: Review }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const { media } = review;
  const shown = media.slice(0, SHOWN_MEDIA);
  const hidden = media.length - shown.length;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", damping: 22, stiffness: 220 }}
      className="sticker mb-5 break-inside-avoid rounded-2xl bg-white p-5"
    >
      <header className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full border-2 border-ink bg-studio-soft px-3 py-0.5 font-medium text-sm">
          {review.brand}
        </span>
        <time
          dateTime={review.createdAt}
          className="font-mono text-[11px] text-muted-foreground uppercase tracking-widest"
        >
          {formatReviewDate(review.createdAt)}
        </time>
      </header>

      <p className="mt-2 font-mono text-[11px] text-muted-foreground uppercase tracking-widest">
        Served by <span className="text-ink">{review.serverName}</span>
      </p>

      <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed">
        {review.text}
      </p>

      {shown.length > 0 && (
        <div
          className={cn(
            "mt-4 grid gap-2",
            shown.length === 1 ? "grid-cols-1" : "grid-cols-2",
          )}
        >
          {shown.map((item, i) => (
            <MediaThumb
              key={item.id}
              item={item}
              onOpen={() => setOpenIndex(i)}
              more={i === shown.length - 1 && hidden > 0 ? hidden : undefined}
              className={cn(
                shown.length === 1 ? "aspect-[4/3]" : "aspect-square",
                shown.length === 3 && i === 0 && "col-span-2 aspect-[2/1]",
              )}
            />
          ))}
        </div>
      )}

      <footer className="mt-4 flex items-center gap-2 border-ink/10 border-t-2 border-dashed pt-3">
        <span
          aria-hidden="true"
          className="flex size-7 items-center justify-center rounded-full border-2 border-ink bg-pass-soft font-medium text-xs"
        >
          {review.reviewerName.charAt(0).toUpperCase()}
        </span>
        <span className="text-sm">{review.reviewerName}</span>
      </footer>

      <MediaLightbox
        media={media}
        index={openIndex}
        onIndexChange={setOpenIndex}
        title={`${review.reviewerName}'s photos from ${review.brand}`}
      />
    </motion.article>
  );
}
