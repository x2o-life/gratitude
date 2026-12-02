export type ReviewMediaKind = "image" | "video";

export type ReviewMedia = {
  id: string;
  kind: ReviewMediaKind;
  /** A data URL for now; becomes a Firebase Storage URL once there's a backend. */
  src: string;
  alt?: string;
};

export type Review = {
  id: string;
  reviewerName: string;
  brand: string;
  serverName: string;
  text: string;
  media: ReviewMedia[];
  /** ISO timestamp. */
  createdAt: string;
};

export type NewReview = Omit<Review, "id" | "createdAt">;
