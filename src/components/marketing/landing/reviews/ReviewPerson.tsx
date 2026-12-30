import { cn } from "@/lib/utils";
import type { Review } from "@/types/review";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

function Face({ name, photo }: { name: string; photo: string | null }) {
  if (photo) return <img src={photo} alt="" width={44} height={44} loading="lazy" className="h-11 w-11 shrink-0 rounded-full object-cover" />;
  return (
    <span aria-hidden className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-foreground/10 text-[14px] font-medium">
      {initials(name)}
    </span>
  );
}

function Details({ review }: { review: Review }) {
  return (
    <>
      <Face name={review.name} photo={review.photo_url} />
      <span className="min-w-0">
        <span className="block truncate text-[15px] font-medium tracking-tight">{review.name}</span>
        {review.role && <span className="block truncate text-[13.5px] text-muted-foreground">{review.role}</span>}
      </span>
    </>
  );
}

/** Who said it. With several reviews, pressing a person shows theirs. */
export function ReviewPerson({ review, on, onPick }: { review: Review; on: boolean; onPick?: () => void }) {
  if (!onPick) return <div className="flex items-center gap-3 pt-5"><Details review={review} /></div>;

  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onPick}
      className={cn(
        "relative flex w-[15rem] shrink-0 snap-start items-center gap-3 border-t pt-5 text-left transition-[opacity,border-color] duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary lg:w-auto lg:min-w-0 lg:flex-1",
        on ? "border-primary opacity-100" : "border-foreground/10 opacity-55 hover:opacity-90",
      )}
    >
      <Details review={review} />
    </button>
  );
}
