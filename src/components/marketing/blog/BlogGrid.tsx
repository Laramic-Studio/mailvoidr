import { QueryErrorState } from "@/components/QueryErrorState";
import { Reveal } from "@/components/marketing/landing/RevealText";
import { useBlogPosts } from "@/hooks/useBlog";
import { BlogCard, BlogCardSkeleton, BlogFeatured } from "./BlogCard";

const GRID = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

/**
 * Published posts, newest first. `featured` shows the newest one large on top.
 * `skip` leaves one out, such as the post being read.
 */
export function BlogGrid({ featured, skip, limit }: { featured?: boolean; skip?: string; limit?: number }) {
  const { data, isLoading, error, refetch, isRefetching } = useBlogPosts();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {featured && <BlogCardSkeleton featured />}
        <div className={GRID}>
          {Array.from({ length: limit ?? 3 }, (_, i) => <BlogCardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  if (error) {
    return <QueryErrorState error={error} subject="the guides" onRetry={() => void refetch()} retrying={isRefetching} framed />;
  }

  const posts = (data ?? []).filter((post) => post.slug !== skip).slice(0, limit);
  if (posts.length === 0) return null;
  const [first, ...rest] = posts;
  const grid = featured ? rest : posts;

  return (
    <div className="space-y-4">
      {featured && (
        <Reveal>
          <BlogFeatured post={first} />
        </Reveal>
      )}
      {grid.length > 0 && (
        <div className={GRID}>
          {grid.map((post, index) => (
            <Reveal key={post.slug} className="h-full" delay={Math.min(index % 3, 2) * 0.05}>
              <BlogCard post={post} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
