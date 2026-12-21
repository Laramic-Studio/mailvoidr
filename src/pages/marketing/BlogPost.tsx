import { ArrowLeft } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { MarketingLayout } from "@/components/layouts/MarketingLayout";
import { BlogArticle } from "@/components/marketing/blog/BlogArticle";
import { BlogGrid } from "@/components/marketing/blog/BlogGrid";
import { ClosingCta } from "@/components/marketing/ClosingCta";
import { useBlogPost } from "@/hooks/useBlog";

export default function BlogPost() {
  const { slug = "" } = useParams();
  const query = useBlogPost(slug);

  return (
    <MarketingLayout immersive>
      <div className="px-5 pb-16 pt-[120px] md:px-10 md:pt-[140px]">
        <div className="mx-auto max-w-[720px]">
          <Link to="/blog" className="inline-flex items-center gap-2 rounded-full text-[14px] text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" /> All guides
          </Link>
          <BlogArticle query={query} />
        </div>
      </div>

      <section className="px-5 pb-20 md:px-10 md:pb-28">
        <div className="mx-auto max-w-[1180px]">
          <h2 className="mb-6 text-[1.6rem] font-normal tracking-[-0.03em]">More guides</h2>
          <BlogGrid skip={slug} limit={3} />
        </div>
      </section>

      <ClosingCta testId="blog-post-cta" title="Ready to try it yourself?" />
    </MarketingLayout>
  );
}
