"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog } from "radix-ui";
import type { ReviewMedia } from "@/lib/reviews/types";
import { cn } from "@/lib/utils";

type MediaLightboxProps = {
  media: ReviewMedia[];
  /** The open item, or null when closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
  title: string;
};

const NAV =
  "absolute top-1/2 flex size-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-white text-ink shadow-[3px_3px_0_0_var(--ink)] transition-transform hover:-translate-y-[55%] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring/40";

/** Full-screen view of a review's photos and videos, with arrow-key navigation. */
export default function MediaLightbox({
  media,
  index,
  onIndexChange,
  title,
}: MediaLightboxProps) {
  const item = index === null ? null : media[index];
  const many = media.length > 1;

  function step(delta: number) {
    if (index === null) return;
    onIndexChange((index + delta + media.length) % media.length);
  }

  return (
    <Dialog.Root
      open={item !== null}
      onOpenChange={(open) => !open && onIndexChange(null)}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-ink/85 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 outline-none md:p-12"
          onKeyDown={(event) => {
            if (!many) return;
            if (event.key === "ArrowRight") step(1);
            if (event.key === "ArrowLeft") step(-1);
          }}
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <Dialog.Description className="sr-only">
            {index !== null && `Item ${index + 1} of ${media.length}`}
          </Dialog.Description>

          {item?.kind === "video" ? (
            // biome-ignore lint/a11y/useMediaCaption: user-uploaded clips have no captions
            <video
              key={item.id}
              src={item.src}
              controls
              autoPlay
              playsInline
              className="max-h-full max-w-full rounded-2xl border-2 border-white/20"
            />
          ) : item ? (
            // biome-ignore lint/performance/noImgElement: data URLs, nothing for next/image to optimise
            <img
              key={item.id}
              src={item.src}
              alt={item.alt ?? ""}
              className="max-h-full max-w-full rounded-2xl border-2 border-white/20 object-contain"
            />
          ) : null}

          <Dialog.Close
            className={cn(
              NAV,
              "top-4 right-4 translate-y-0 hover:translate-y-[-2px]",
            )}
            aria-label="Close"
          >
            <X className="size-5" />
          </Dialog.Close>

          {many && (
            <>
              <button
                type="button"
                className={cn(NAV, "left-3 md:left-6")}
                onClick={() => step(-1)}
                aria-label="Previous"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                className={cn(NAV, "right-3 md:right-6")}
                onClick={() => step(1)}
                aria-label="Next"
              >
                <ChevronRight className="size-5" />
              </button>
              <p className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full bg-white px-3 py-1 font-mono text-[11px] text-ink tracking-widest">
                {(index ?? 0) + 1} / {media.length}
              </p>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
