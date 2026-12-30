import { useEffect } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReviews } from "@/hooks/useReviews";
import { cn } from "@/lib/utils";
import type { Review } from "@/types/review";
import { ReviewCard } from "./reviews/ReviewCard";
import { Reveal } from "./RevealText";
import { SectionHeading } from "./SectionHeading";

/** Few reviews get fewer, wider columns, so there is never an empty one. */
function columnsFor(count: number) {
  if (count === 1) return "mx-auto max-w-[640px]";
  if (count === 2 || count === 4) return "mx-auto max-w-[900px] sm:columns-2";
  return "sm:columns-2 lg:columns-3";
}

function Reviews({ reviews }: { reviews: Review[] }) {
  // They arrive after the page was measured and push the sections below them down.
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section data-testid="landing-reviews" className="px-5 py-20 md:px-10 md:py-28">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading title="What customers say." centered />
        <Reveal className="mt-12 md:mt-16">
          <div className={cn("gap-4 lg:gap-5", columnsFor(reviews.length))}>
            {reviews.map((review) => (
              <div key={review.id} className="mb-4 break-inside-avoid lg:mb-5">
                <ReviewCard review={review} />
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Reviews added in the admin portal. Nothing shows until there is one. */
export function CustomerReviews() {
  const { data } = useReviews();
  return data?.length ? <Reviews reviews={data} /> : null;
}
