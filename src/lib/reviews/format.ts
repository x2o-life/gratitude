const DAY = 86_400_000;

/** "Today", "Yesterday", "3 days ago", then a short date. */
export function formatReviewDate(iso: string, now = new Date()) {
  const date = new Date(iso);
  const days = Math.floor((now.getTime() - date.getTime()) / DAY);
  if (days < 1) return "Today";
  if (days < 2) return "Yesterday";
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
}
