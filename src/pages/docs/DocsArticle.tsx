import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { DocsLayout } from '@/components/layouts/DocsLayout';
import { DocsSectionView } from '@/components/docs/sections/DocsSectionView';
import { InlineText } from '@/components/docs/sections/InlineText';
import { buildDocsLanguageTabs } from '@/content/docs/samples';
import { mailSendUrl } from '@/content/marketing/home';
import { useDocsPage } from '@/hooks/useDocsPage';

export default function DocsArticle() {
  const { slug = 'quickstart' } = useParams();
  const page = useDocsPage(slug);
  const toc = page.sections.map(({ id, title }) => ({ id, title }));
  const sendUrl = mailSendUrl();
  const languageTabs = useMemo(() => buildDocsLanguageTabs(sendUrl), [sendUrl]);

  return (
    <DocsLayout toc={toc} title={page.title}>
      <article key={slug} className="space-y-12">
        <header>
          <h1 className="text-balance text-[clamp(2.2rem,4vw,3rem)] font-normal leading-[1.06] tracking-[-0.035em]">{page.title}</h1>
          <p className="mt-4 max-w-2xl text-pretty text-[16.5px] leading-relaxed text-muted-foreground">
            <InlineText text={page.description} />
          </p>
        </header>

        {page.sections.map((section) => (
          <DocsSectionView key={section.id} section={section} languageTabs={languageTabs} />
        ))}
      </article>
    </DocsLayout>
  );
}
