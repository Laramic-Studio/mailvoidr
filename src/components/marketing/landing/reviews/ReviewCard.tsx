import { TRAY } from "@/components/avara/styles";
import { cn } from "@/lib/utils";
import type { Review } from "@/types/review";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

function Face({ name, photo }: { name: string; photo: string | null }) {
  if (photo) return <img src={photo} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 shrink-0 rounded-full object-cover" />;
  return (
    <span aria-hidden className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-foreground/10 text-[13px] font-medium">
      {initials(name)}
    </span>
  );
}

/** What one customer said, and who they are. As tall as their words. */
export function ReviewCard({ review }: { review: Review }) {
  return (
    <figure className={cn(TRAY, "p-6 md:p-7")}>
      <blockquote className="text-pretty text-[17px] leading-[1.55] tracking-[-0.01em]">{review.quote}</blockquote>
      <figcaption className="mt-6 flex items-center gap-3">
        <Face name={review.name} photo={review.photo_url} />
        <span className="min-w-0">
          <span className="block text-[15px] font-medium tracking-tight">{review.name}</span>
          {review.role && <span className="block text-[13.5px] text-muted-foreground">{review.role}</span>}
        </span>
      </figcaption>
    </figure>
  );
}
