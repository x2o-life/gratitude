import type { Metadata } from "next";
import { Footer } from "@/components/home/join";
import ReviewsBoard from "@/components/reviews/reviews-board";
import { OG_ALT, OG_SIZE } from "@/lib/og";
import { SITE } from "@/lib/site";

const TITLE = "Reviews";
const DESCRIPTION =
  "Notes of thanks from people about the brands they love on Gratitude, and the people who served them.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/reviews" },
  openGraph: {
    type: "website",
    url: "/reviews",
    siteName: SITE.name,
    title: `${TITLE} | ${SITE.name}`,
    description: DESCRIPTION,
    locale: SITE.locale,
    images: [{ url: "/opengraph-image", ...OG_SIZE, alt: OG_ALT }],
  },
  twitter: { title: `${TITLE} | ${SITE.name}` },
};

export default function ReviewsPage() {
  return (
    <>
      <ReviewsBoard />
      <Footer />
    </>
  );
}
