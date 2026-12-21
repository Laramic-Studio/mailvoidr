import type { UseQueryResult } from "@tanstack/react-query";
import { useEffect } from "react";
import { PillLink } from "@/components/avara/PillLink";
import { EmptyState } from "@/components/EmptyState";
import { QueryErrorState } from "@/components/QueryErrorState";
import { getApiErrorStatus } from "@/lib/api";
import { blogMeta } from "@/lib/blog-format";
import { applyPageMeta, setStructuredData } from "@/lib/seo";
import { absoluteUrl, SITE_NAME } from "@/content/seo";
import type { BlogPost } from "@/types/blog";
import { BlogBody } from "./BlogBody";
import { BlogThumb } from "./BlogThumb";

/** The post itself, or a clear message when it is loading, missing or failed. */
export function BlogArticle({ query }: { query: UseQueryResult<BlogPost> }) {
  const { data: post, isLoading, error, refetch, isRefetching } = query;

  useEffect(() => {
    if (!post) return;
    const path = `/blog/${post.slug}`;
    applyPageMeta({
      path,
      title: `${post.title} | ${SITE_NAME}`,
      description: post.excerpt,
      image: post.cover_url ?? undefined,
      type: "article",
      publishedAt: post.published_at,
    });
    setStructuredData({
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      ...(post.cover_url ? { image: post.cover_url } : {}),
      ...(post.published_at ? { datePublished: post.published_at } : {}),
      author: post.author ? { "@type": "Person", name: post.author } : { "@type": "Organization", name: SITE_NAME },
      publisher: { "@type": "Organization", name: SITE_NAME },
      mainEntityOfPage: absoluteUrl(path),
    });
    return () => setStructuredData(null);
  }, [post]);

  if (isLoading) {
    return (
      <div className="mt-10 space-y-4" aria-hidden>
        <div className="h-3.5 w-40 animate-pulse rounded-full bg-foreground/[0.06]" />
        <div className="h-10 w-4/5 animate-pulse rounded-full bg-foreground/[0.08]" />
        <div className="h-4 w-full animate-pulse rounded-full bg-foreground/[0.05]" />
      </div>
    );
  }

  if (error && getApiErrorStatus(error) === 404) {
    return <EmptyState className="mt-10" framed title="We couldn't find that guide" description="It may have moved or been taken down." action={<PillLink to="/blog">See all guides</PillLink>} />;
  }

  if (error || !post) {
    return <div className="mt-10"><QueryErrorState error={error} subject="this guide" onRetry={() => void refetch()} retrying={isRefetching} framed /></div>;
  }

  return (
    <article className="mt-10" data-testid="blog-article">
      <p className="text-[13.5px] text-muted-foreground">{blogMeta(post, true)}</p>
      <h1 className="mt-4 text-balance text-[clamp(2.2rem,4.4vw,3.4rem)] font-normal leading-[1.06] tracking-[-0.035em]">{post.title}</h1>
      <p className="mt-5 text-pretty text-[17px] leading-relaxed text-muted-foreground">{post.excerpt}</p>
      <BlogThumb post={post} className="mt-10 aspect-[16/9]" padding="p-10 sm:p-16" />
      <div className="mt-12">
        <BlogBody html={post.html} />
      </div>
    </article>
  );
}
