"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Play, Send, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { type DragEvent, useEffect, useId, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { MonoLabel, PillButton } from "@/components/home/kit";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { track } from "@/lib/analytics";
import {
  MAX_MEDIA,
  mediaKind,
  toReviewMedia,
  validateMediaFile,
} from "@/lib/reviews/media";
import type { Review } from "@/lib/reviews/types";
import { cn } from "@/lib/utils";
import {
  ReviewStorageFullError,
  selectAddReview,
  useReviewsStore,
} from "@/stores/reviews-store";

const FIELD =
  "h-11 rounded-xl border-2 border-ink/15 bg-white px-3 shadow-none focus-visible:border-ink focus-visible:ring-0";

const reviewSchema = z.object({
  reviewerName: z.string().trim().min(1, "Your name is required."),
  brand: z.string().trim().min(1, "Which brand was it?"),
  serverName: z.string().trim().min(1, "Who served you?"),
  text: z
    .string()
    .trim()
    .min(10, "Tell us a little more (10 characters or more).")
    .max(1000, "Keep it under 1000 characters."),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

type PickedFile = { id: string; file: File; preview: string };

type AddReviewDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAdded: (review: Review) => void;
  /** Brands already on the board, offered as suggestions. */
  brands: string[];
};

function MediaPicker({
  files,
  onAdd,
  onRemove,
  error,
  disabled,
}: {
  files: PickedFile[];
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
  error: string | null;
  disabled: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const full = files.length >= MAX_MEDIA;

  function onDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    if (!disabled) onAdd(Array.from(event.dataTransfer.files));
  }

  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel>
        Photos & videos{" "}
        <span className="font-normal text-muted-foreground">
          (optional, up to {MAX_MEDIA})
        </span>
      </FieldLabel>
      <div className="grid grid-cols-4 gap-2">
        {files.map((picked) => (
          <div
            key={picked.id}
            className="relative aspect-square overflow-hidden rounded-xl border-2 border-ink bg-muted"
          >
            {mediaKind(picked.file) === "video" ? (
              <>
                <video
                  src={picked.preview}
                  muted
                  playsInline
                  className="size-full object-cover"
                />
                <Play className="absolute bottom-1.5 left-1.5 size-4 fill-white text-white drop-shadow" />
              </>
            ) : (
              // biome-ignore lint/performance/noImgElement: local object URL preview
              <img
                src={picked.preview}
                alt={picked.file.name}
                className="size-full object-cover"
              />
            )}
            <button
              type="button"
              onClick={() => onRemove(picked.id)}
              disabled={disabled}
              aria-label={`Remove ${picked.file.name}`}
              className="absolute top-1 right-1 flex size-6 cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-white"
            >
              <X className="size-3" />
            </button>
          </div>
        ))}
        {!full && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-ink/25 border-dashed text-muted-foreground transition-colors hover:border-ink hover:text-ink",
              files.length === 0
                ? "col-span-4 h-28 flex-row gap-3"
                : "aspect-square",
              dragging && "border-pass bg-pass-wash text-ink",
            )}
          >
            <ImagePlus className="size-5" />
            <span className="text-xs">
              {files.length === 0 ? "Drop or pick photos and videos" : "Add"}
            </span>
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        hidden
        onChange={(event) => {
          onAdd(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}

export default function AddReviewDialog({
  open,
  onOpenChange,
  onAdded,
  brands,
}: AddReviewDialogProps) {
  const addReview = useReviewsStore(selectAddReview);
  const brandListId = useId();
  const [files, setFiles] = useState<PickedFile[]>([]);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { reviewerName: "", brand: "", serverName: "", text: "" },
  });

  // Free preview URLs when files are removed or the dialog unmounts.
  const filesRef = useRef(files);
  useEffect(() => {
    filesRef.current = files;
  }, [files]);
  useEffect(
    () => () => {
      for (const picked of filesRef.current)
        URL.revokeObjectURL(picked.preview);
    },
    [],
  );

  function addFiles(incoming: File[]) {
    setMediaError(null);
    const room = MAX_MEDIA - files.length;
    const accepted: PickedFile[] = [];
    for (const file of incoming) {
      const problem = validateMediaFile(file);
      if (problem) {
        setMediaError(problem);
        continue;
      }
      if (accepted.length >= room) {
        setMediaError(`You can add up to ${MAX_MEDIA} photos or videos.`);
        break;
      }
      accepted.push({
        id: crypto.randomUUID(),
        file,
        preview: URL.createObjectURL(file),
      });
    }
    setFiles((current) => [...current, ...accepted]);
  }

  function removeFile(id: string) {
    setMediaError(null);
    setFiles((current) => {
      const removed = current.find((picked) => picked.id === id);
      if (removed) URL.revokeObjectURL(removed.preview);
      return current.filter((picked) => picked.id !== id);
    });
  }

  function reset() {
    form.reset();
    for (const picked of files) URL.revokeObjectURL(picked.preview);
    setFiles([]);
    setMediaError(null);
    setSubmitError(null);
  }

  async function onSubmit(values: ReviewFormValues) {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const media = await Promise.all(
        files.map((picked) => toReviewMedia(picked.file)),
      );
      const review = addReview({ ...values, media });
      track("review_submitted", {
        brand: review.brand,
        media_count: media.length,
      });
      reset();
      onAdded(review);
      onOpenChange(false);
    } catch (error) {
      console.error("Review submission failed", error);
      setSubmitError(
        error instanceof ReviewStorageFullError
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (isSubmitting) return;
        onOpenChange(next);
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-ink/40 backdrop-blur-[2px] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          className={cn(
            "fixed z-[60] flex max-h-[92dvh] w-full flex-col overflow-y-auto border-2 border-ink bg-cream p-5 outline-none md:p-7",
            // Bottom sheet on phones, a centred sticker card from sm up.
            "inset-x-0 bottom-0 rounded-t-3xl data-[state=closed]:animate-out data-[state=closed]:slide-out-to-bottom data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom",
            "sm:inset-x-auto sm:bottom-auto sm:top-1/2 sm:left-1/2 sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:shadow-[6px_6px_0_0_var(--ink)] sm:data-[state=closed]:slide-out-to-bottom-0 sm:data-[state=closed]:zoom-out-95 sm:data-[state=open]:slide-in-from-bottom-0 sm:data-[state=open]:zoom-in-95",
          )}
        >
          <div className="mx-auto mb-4 h-1.5 w-10 shrink-0 rounded-full bg-ink/15 sm:hidden" />
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <MonoLabel>New review</MonoLabel>
              <Dialog.Title className="mt-1 text-balance font-normal font-serif text-4xl leading-[0.95] tracking-tight [&_em]:text-pass-strong">
                Say <em>thanks</em>
              </Dialog.Title>
              <Dialog.Description className="mt-1 text-muted-foreground text-sm">
                Who looked after you, and where?
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close"
              disabled={isSubmitting}
              className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-ink bg-white"
            >
              <X className="size-4" />
            </Dialog.Close>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <Controller
                  name="brand"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="review-brand">Brand</FieldLabel>
                      <Input
                        className={FIELD}
                        {...field}
                        id="review-brand"
                        list={brandListId}
                        autoComplete="off"
                        placeholder="Brew Lab"
                        aria-invalid={fieldState.invalid}
                        disabled={isSubmitting}
                      />
                      <datalist id={brandListId}>
                        {brands.map((brand) => (
                          <option key={brand} value={brand} />
                        ))}
                      </datalist>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  name="serverName"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="review-server">Served by</FieldLabel>
                      <Input
                        className={FIELD}
                        {...field}
                        id="review-server"
                        autoComplete="off"
                        placeholder="Kasun"
                        aria-invalid={fieldState.invalid}
                        disabled={isSubmitting}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>
              <Controller
                name="text"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="review-text">Your review</FieldLabel>
                    <Textarea
                      {...field}
                      id="review-text"
                      rows={4}
                      placeholder="What made the visit great?"
                      className="min-h-28 rounded-xl border-2 border-ink/15 bg-white px-3 py-2.5 shadow-none focus-visible:border-ink focus-visible:ring-0"
                      aria-invalid={fieldState.invalid}
                      disabled={isSubmitting}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <MediaPicker
                files={files}
                onAdd={addFiles}
                onRemove={removeFile}
                error={mediaError}
                disabled={isSubmitting}
              />
              <Controller
                name="reviewerName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="review-name">Your name</FieldLabel>
                    <Input
                      className={FIELD}
                      {...field}
                      id="review-name"
                      autoComplete="given-name"
                      placeholder="Ayesha"
                      aria-invalid={fieldState.invalid}
                      disabled={isSubmitting}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </FieldGroup>
            {submitError && (
              <p role="alert" className="mt-3 text-destructive text-sm">
                {submitError}
              </p>
            )}
            <div className="mt-6 flex justify-end">
              <PillButton
                type="submit"
                disabled={isSubmitting}
                accent="var(--pass)"
                icon={<Send />}
                className="w-full sm:w-auto"
              >
                {isSubmitting ? "Posting..." : "Post review"}
              </PillButton>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
