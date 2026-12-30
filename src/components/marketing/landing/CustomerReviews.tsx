import { useEffect, useMemo, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReviews } from "@/hooks/useReviews";
import type { Review } from "@/types/review";
import { ReviewPerson } from "./reviews/ReviewPerson";
import { ReviewQuote } from "./reviews/ReviewQuote";
import { SectionHeading } from "./SectionHeading";
import { useAutoCycle } from "./useAutoCycle";

/** Long enough to read it: a pause, then time for every letter. */
const readingTime = (quote: string) => 2800 + quote.length * 48;

function Reviews({ reviews }: { reviews: Review[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const holds = useMemo(() => reviews.map((r) => readingTime(r.quote)), [reviews]);
  const { index, pick, seen } = useAutoCycle(ref, holds);
  const several = reviews.length > 1;

  // It arrives after the page was measured and pushes the sections below it down.
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section data-testid="landing-reviews" className="px-5 py-20 md:px-10 md:py-28">
      <div className="mx-auto max-w-[1180px]">
        <SectionHeading title="What customers say." />
        <div ref={ref} className="mt-12 md:mt-16">
          <div className="grid max-w-[1000px]">
            {reviews.map((review, i) => (
              <ReviewQuote key={review.id} text={review.quote} on={seen && i === index} />
            ))}
          </div>
          <div className="-mx-5 mt-10 flex snap-x scroll-px-5 gap-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:-mx-10 md:mt-14 md:scroll-px-10 md:px-10 lg:mx-0 lg:px-0">
            {reviews.map((review, i) => (
              <ReviewPerson key={review.id} review={review} on={i === index} onPick={several ? () => pick(i) : undefined} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Reviews added in the admin portal. Nothing shows until there is one. */
export function CustomerReviews() {
  const { data } = useReviews();
  return data?.length ? <Reviews reviews={data} /> : null;
}
