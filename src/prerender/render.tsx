/**
 * Build-time only (scripts/seo-build.mjs): renders public pages to plain HTML so
 * crawlers that don't run JavaScript (ChatGPT, Claude, Perplexity) can read them.
 */
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { Route, Routes, StaticRouter } from "react-router-dom";
import { queryKeys } from "@/lib/query-keys";
import type { BlogPost, BlogPostSummary } from "@/types/blog";
import type { Review } from "@/types/review";
import type { SdkAvailability } from "@/types/sdk";
import DocsLanding from "@/pages/docs/DocsLanding";
import DocsArticle from "@/pages/docs/DocsArticle";
import MarketingHome from "@/pages/marketing/Home";
import Features from "@/pages/marketing/Features";
import Pricing from "@/pages/marketing/Pricing";
import Enterprise from "@/pages/marketing/Enterprise";
import Blog from "@/pages/marketing/Blog";
import BlogPostPage from "@/pages/marketing/BlogPost";
import About from "@/pages/marketing/About";
import Careers from "@/pages/marketing/Careers";
import Changelog from "@/pages/marketing/Changelog";
import Compare from "@/pages/marketing/Compare";
import ComparePage from "@/pages/marketing/ComparePage";
import Status from "@/pages/marketing/Status";
import Contact from "@/pages/marketing/Contact";
import Terms from "@/pages/marketing/Terms";
import Privacy from "@/pages/marketing/Privacy";

const PAGES: [string, () => ReactElement][] = [
  ["/", () => <MarketingHome />],
  ["/features", () => <Features />],
  ["/pricing", () => <Pricing />],
  ["/enterprise", () => <Enterprise />],
  ["/blog", () => <Blog />],
  ["/blog/:slug", () => <BlogPostPage />],
  ["/about", () => <About />],
  ["/careers", () => <Careers />],
  ["/changelog", () => <Changelog />],
  ["/compare", () => <Compare />],
  ["/compare/:slug", () => <ComparePage />],
  ["/status", () => <Status />],
  ["/contact", () => <Contact />],
  ["/terms", () => <Terms />],
  ["/privacy", () => <Privacy />],
  ["/docs", () => <DocsLanding />],
  ["/docs/:slug", () => <DocsArticle />],
];

export function renderPage(
  url: string,
  blog: { list: BlogPostSummary[]; posts: BlogPost[] },
  sdks: SdkAvailability = {},
  reviews: Review[] = [],
): string {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  client.setQueryData(queryKeys.blog.all, blog.list);
  // Empty when the API gave no answer; the pages then use what the code knows.
  client.setQueryData(queryKeys.sdks, sdks);
  client.setQueryData(queryKeys.reviews, reviews);
  for (const post of blog.posts) client.setQueryData(queryKeys.blog.post(post.slug), post);

  return renderToString(
    <QueryClientProvider client={client}>
        <StaticRouter location={url}>
          <Routes>
            {PAGES.map(([path, el]) => (
              <Route key={path} path={path} element={el()} />
            ))}
          </Routes>
        </StaticRouter>
    </QueryClientProvider>,
  );
}
