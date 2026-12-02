import type { Review, ReviewMedia } from "@/lib/reviews/types";

/** A sticker-style placeholder photo, drawn inline so seed reviews need no hosting. */
function tile(
  id: string,
  from: string,
  to: string,
  label: string,
): ReviewMedia {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><text x="200" y="165" text-anchor="middle" font-family="Georgia,serif" font-size="34" font-style="italic" fill="#16161d">${label}</text></svg>`;
  return {
    id,
    kind: "image",
    src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
    alt: label,
  };
}

/** Midnight UTC `days` ago, so server and client render the same seed dates. */
function daysAgo(days: number) {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return new Date(today.getTime() - days * 86_400_000).toISOString();
}

/** Seed reviews shown until the board is backed by real data. */
export const SEED_REVIEWS: Review[] = [
  {
    id: "seed-1",
    reviewerName: "Ayesha",
    brand: "Brew Lab",
    serverName: "Kasun",
    text: "Kasun remembered my oat flat white from last week and had it going before I reached the counter. Got my free cup on the Pass too!",
    media: [tile("seed-1-a", "#ede9fe", "#a78bfa", "Flat white")],
    createdAt: daysAgo(1),
  },
  {
    id: "seed-2",
    reviewerName: "Dinesh",
    brand: "Kottu Republic",
    serverName: "Nimali",
    text: "Fast, friendly and the cheese kottu was perfect. Nimali told us about the loyalty reward without us asking.",
    media: [
      tile("seed-2-a", "#ffedd5", "#ff8a3d", "Cheese kottu"),
      tile("seed-2-b", "#fde047", "#ff8a3d", "Lime juice"),
    ],
    createdAt: daysAgo(2),
  },
  {
    id: "seed-3",
    reviewerName: "Sachini",
    brand: "Glow Studio",
    serverName: "Tharushi",
    text: "Best blow-dry I've had in Colombo. Tharushi was patient and explained every product she used.",
    media: [],
    createdAt: daysAgo(3),
  },
  {
    id: "seed-4",
    reviewerName: "Ravi",
    brand: "Brew Lab",
    serverName: "Shehan",
    text: "Quiet spot to work, great Wi-Fi, and Shehan's pour-over is worth the wait.",
    media: [
      tile("seed-4-a", "#fff8ec", "#fde047", "Pour-over"),
      tile("seed-4-b", "#f5f3ff", "#8b5cf6", "Corner table"),
      tile("seed-4-c", "#d1fae5", "#34d399", "Plants"),
    ],
    createdAt: daysAgo(5),
  },
  {
    id: "seed-5",
    reviewerName: "Nuwan",
    brand: "Island Bakes",
    serverName: "Fathima",
    text: "Fathima saved the last butter cake for me when she saw me parking. That's service.",
    media: [tile("seed-5-a", "#fff8ec", "#ff5a5f", "Butter cake")],
    createdAt: daysAgo(8),
  },
  {
    id: "seed-6",
    reviewerName: "Hiruni",
    brand: "Kottu Republic",
    serverName: "Ashan",
    text: "Took my parents for dinner. Ashan was lovely with them and split the bill without any fuss.",
    media: [],
    createdAt: daysAgo(11),
  },
  {
    id: "seed-7",
    reviewerName: "Malik",
    brand: "Glow Studio",
    serverName: "Dilini",
    text: "Clean, calm and on time. Dilini did a great job with my beard trim.",
    media: [
      tile("seed-7-a", "#ede9fe", "#fde047", "Fresh trim"),
      tile("seed-7-b", "#ffedd5", "#a78bfa", "Before"),
      tile("seed-7-c", "#d1fae5", "#fde047", "After"),
      tile("seed-7-d", "#f5f3ff", "#ff8a3d", "The chair"),
      tile("seed-7-e", "#fff8ec", "#34d399", "Products"),
    ],
    createdAt: daysAgo(14),
  },
  {
    id: "seed-8",
    reviewerName: "Kavya",
    brand: "Island Bakes",
    serverName: "Roshan",
    text: "The chocolate biscuit pudding is unreal. Roshan packed it so well it survived a tuk-tuk ride home.",
    media: [tile("seed-8-a", "#ffedd5", "#7c3aed", "Biscuit pudding")],
    createdAt: daysAgo(20),
  },
];
