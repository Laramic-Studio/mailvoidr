import { Link } from "react-router-dom";
import { TRAY } from "@/components/avara/styles";
import { blogMeta } from "@/lib/blog-format";
import { cn } from "@/lib/utils";
import type { BlogPostSummary } from "@/types/blog";
import { BlogThumb } from "./BlogThumb";

const CARD = cn(TRAY, "group flex h-full outline-none transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring/40");

/** One post in the grid: picture, what it is, and what it helps with. */
export function BlogCard({ post }: { post: BlogPostSummary }) {
  return (
    <Link to={`/blog/${post.slug}`} data-testid={`blog-card-${post.slug}`} className={cn(CARD, "flex-col p-2")}>
      <BlogThumb post={post} className="aspect-[16/10]" padding="px-9 py-7" />
      <span className="flex flex-1 flex-col px-4 pb-4 pt-5">
        <span className="text-[12.5px] text-muted-foreground">{blogMeta(post)}</span>
        <span className="mt-2.5 block text-balance text-[1.15rem] leading-snug tracking-[-0.02em] transition-colors group-hover:text-primary">{post.title}</span>
        <span className="mt-2 line-clamp-2 block text-pretty text-[14px] leading-relaxed text-muted-foreground">{post.excerpt}</span>
      </span>
    </Link>
  );
}

/** The newest post, large, at the top of the list. */
export function BlogFeatured({ post }: { post: BlogPostSummary }) {
  return (
    <Link to={`/blog/${post.slug}`} data-testid="blog-featured" className={cn(CARD, "flex-col gap-2 p-2 md:grid md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] md:gap-0")}>
      <BlogThumb post={post} className="aspect-[16/10] md:aspect-auto md:min-h-[340px]" padding="p-10 md:p-14" />
      <span className="flex flex-col justify-center px-5 pb-6 pt-4 md:px-10 md:py-10">
        <span className="text-[13px] text-muted-foreground">{blogMeta(post, true)}</span>
        <span className="mt-4 block text-balance text-[clamp(1.6rem,2.6vw,2.2rem)] leading-[1.12] tracking-[-0.03em] transition-colors group-hover:text-primary">{post.title}</span>
        <span className="mt-4 block text-pretty text-[15.5px] leading-relaxed text-muted-foreground">{post.excerpt}</span>
        <span className="mt-7 inline-flex items-center gap-2 text-[14px] text-primary">
          Read the guide <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
        </span>
      </span>
    </Link>
  );
}

export function BlogCardSkeleton({ featured }: { featured?: boolean }) {
  return (
    <div className={cn(TRAY, "p-2", featured && "md:grid md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]")} aria-hidden>
      <div className={cn("animate-pulse rounded-[1.25rem] bg-foreground/[0.05]", featured ? "aspect-[16/10] md:aspect-auto md:min-h-[340px]" : "aspect-[16/10]")} />
      <div className={cn("space-y-3 px-4 pb-4 pt-5", featured && "md:px-10 md:py-10")}>
        <div className="h-3 w-28 animate-pulse rounded-full bg-foreground/[0.06]" />
        <div className="h-5 w-4/5 animate-pulse rounded-full bg-foreground/[0.08]" />
        <div className="h-3.5 w-full animate-pulse rounded-full bg-foreground/[0.05]" />
      </div>
    </div>
  );
}
