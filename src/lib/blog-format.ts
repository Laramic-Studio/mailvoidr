import type { BlogPostSummary } from '@/types/blog';

/** "Guide · 4 min read", with the date when there is one. */
export function blogMeta(post: BlogPostSummary, withDate = false): string {
  const parts = [post.category, `${post.read_minutes} min read`];
  if (withDate && post.published_at) {
    parts.push(new Date(post.published_at).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }));
  }
  return parts.join(' · ');
}
