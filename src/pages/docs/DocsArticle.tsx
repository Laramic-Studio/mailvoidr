import { DocsLayout } from '@/components/layouts/DocsLayout';
import { CodeBlock, LanguageTabsCodeBlock } from '@/components/ui/code-block';
import { getDocsPage, getDocsToc } from '@/content/docs/pages';
import type { DocsSection } from '@/content/docs/types';
import { buildDocsLanguageTabs } from '@/content/docs/samples';
import { mailSendUrl } from '@/content/marketing/home';
import { Check, Copy, Info } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

const SHIKI_LANG: Record<string, string> = {
  bash: 'bash',
  json: 'json',
  javascript: 'javascript',
  typescript: 'typescript',
  text: 'text',
  php: 'php',
  go: 'go',
  python: 'python',
};

/** Renders `backticked` parts of a string as inline code. */
function InlineText({ text }: { text: string }) {
  return (
    <>
      {text.split('`').map((part, index) =>
        index % 2 === 1 ? (
          <code
            key={index}
            className="rounded border border-border bg-muted px-1 py-px text-[0.9em] text-foreground [overflow-wrap:anywhere]"
          >
            {part}
          </code>
        ) : (
          part
        ),
      )}
    </>
  );
}

function CopyPathButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(path);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the path stays selectable.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? 'Copied' : `Copy ${path}`}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

function EndpointsSection({ section }: { section: Extract<DocsSection, { kind: 'endpoints' }> }) {
  return (
    <section id={section.id} className="scroll-mt-20">
      <h2 className="text-xl tracking-tight font-medium">{section.title}</h2>
      {section.body ? (
        <p className="mt-3 text-[14.5px] text-muted-foreground leading-relaxed"><InlineText text={section.body} /></p>
      ) : null}
      <ul className="mt-4 divide-y divide-border rounded-md border border-border">
        {section.endpoints.map((endpoint) => (
          <li key={`${endpoint.method} ${endpoint.path}`} className="flex items-center gap-3 py-1.5 pl-4 pr-2">
            <span
              className={`w-10 shrink-0 font-code text-[12px] font-medium ${
                endpoint.method === 'POST' ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              {endpoint.method}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-x-4 gap-y-0.5 py-1 sm:flex-row sm:items-center sm:justify-between">
              <code className="text-[13px] text-foreground [overflow-wrap:anywhere]">{endpoint.path}</code>
              {endpoint.description ? (
                <span className="text-[13px] text-muted-foreground sm:text-right">{endpoint.description}</span>
              ) : null}
            </div>
            <CopyPathButton path={endpoint.path} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function ProseSection({ section }: { section: Extract<DocsSection, { kind: 'prose' }> }) {
  return (
    <section id={section.id} className="scroll-mt-20">
      <h2 className="text-xl tracking-tight font-medium">{section.title}</h2>
      <div className="mt-3 space-y-3">
        {section.paragraphs.map((paragraph) => (
          <p key={paragraph} className="text-[14.5px] text-muted-foreground leading-relaxed">
            <InlineText text={paragraph} />
          </p>
        ))}
      </div>
      {section.callout ? (
        <div className="mt-4 border border-primary/30 bg-primary/5 rounded-md p-4 flex items-start gap-3">
          <Info className="h-4 w-4 text-primary mt-0.5 shrink-0" />
          <div className="text-[13.5px]">
            <strong className="block">{section.callout.title}</strong>
            <span className="text-muted-foreground">
              <InlineText text={section.callout.body} />
              {section.callout.link ? (
                <>
                  {' '}
                  <Link className="text-primary hover:underline" to={section.callout.link.to}>
                    {section.callout.link.label}
                  </Link>
                  .
                </>
              ) : null}
            </span>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function CodeSection({ section }: { section: Extract<DocsSection, { kind: 'code' }> }) {
  return (
    <section id={section.id} className="scroll-mt-20">
      <h2 className="text-xl tracking-tight font-medium">{section.title}</h2>
      {section.body ? (
        <p className="mt-3 text-[14.5px] text-muted-foreground leading-relaxed"><InlineText text={section.body} /></p>
      ) : null}
      <CodeBlock
        className="mt-4"
        language={SHIKI_LANG[section.language] ?? section.language}
        filename={section.language === 'text' ? 'Plain text' : undefined}
        code={section.code}
        scrollable
        maxHeight={480}
      />
    </section>
  );
}

function SendTabsSection({
  section,
  languageTabs,
}: {
  section: Extract<DocsSection, { kind: 'send-tabs' }>;
  languageTabs: ReturnType<typeof buildDocsLanguageTabs>;
}) {
  return (
    <section id={section.id} className="scroll-mt-20">
      <h2 className="text-xl tracking-tight font-medium">{section.title}</h2>
      {section.body ? (
        <p className="mt-3 text-[14.5px] text-muted-foreground leading-relaxed"><InlineText text={section.body} /></p>
      ) : null}
      <LanguageTabsCodeBlock className="mt-4" tabs={languageTabs} scrollable maxHeight={480} />
    </section>
  );
}

/** First columns that hold plain labels rather than code. */
const LABEL_COLUMNS = new Set(['Runtime', 'Key type', 'Route group']);

function TableSection({ section }: { section: Extract<DocsSection, { kind: 'table' }> }) {
  const firstCellClass = LABEL_COLUMNS.has(section.columns[0])
    ? 'text-foreground'
    : 'font-code text-[12.5px] text-foreground';

  return (
    <section id={section.id} className="scroll-mt-20">
      <h2 className="text-xl tracking-tight font-medium">{section.title}</h2>
      {section.body ? (
        <p className="mt-3 text-[14.5px] text-muted-foreground leading-relaxed"><InlineText text={section.body} /></p>
      ) : null}
      {/* Phones: one stacked block per row instead of squeezed columns */}
      <ul className="mt-4 divide-y divide-border rounded-md border border-border text-[13.5px] sm:hidden">
        {section.rows.map((row) => (
          <li key={row.join('|')} className="space-y-1.5 px-4 py-3">
            <div className={`${firstCellClass} [overflow-wrap:anywhere]`}>
              <InlineText text={row[0]} />
            </div>
            {row.slice(1).map((cell, index) => (
              <div key={section.columns[index + 1]} className="flex gap-3 text-muted-foreground">
                <span className="w-20 shrink-0">{section.columns[index + 1]}</span>
                <span className="min-w-0 flex-1 text-foreground/90 [overflow-wrap:anywhere]">
                  <InlineText text={cell} />
                </span>
              </div>
            ))}
          </li>
        ))}
      </ul>
      <div className="mt-4 hidden overflow-x-auto border border-border rounded-md sm:block">
        <table className="w-full text-left text-[13.5px]">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              {section.columns.map((column) => (
                <th key={column} className="px-4 py-2.5 font-medium text-foreground whitespace-nowrap">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {section.rows.map((row) => (
              <tr key={row.join('|')} className="border-b border-border last:border-0">
                {row.map((cell, index) => (
                  <td
                    key={`${row[0]}-${index}`}
                    className={`px-4 py-2.5 align-top ${
                      index === 0 ? firstCellClass : 'text-muted-foreground'
                    }`}
                  >
                    <InlineText text={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function LinksSection({ section }: { section: Extract<DocsSection, { kind: 'links' }> }) {
  return (
    <section id={section.id} className="scroll-mt-20">
      <h2 className="text-xl tracking-tight font-medium">{section.title}</h2>
      {section.body ? (
        <p className="mt-3 text-[14.5px] text-muted-foreground leading-relaxed"><InlineText text={section.body} /></p>
      ) : null}
      <ul className="mt-3 space-y-2 text-[14.5px]">
        {section.links.map((item) => (
          <li key={item.href}>
            →{' '}
            <Link className="text-primary hover:underline" to={item.href}>
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

function DocsSectionView({
  section,
  languageTabs,
}: {
  section: DocsSection;
  languageTabs: ReturnType<typeof buildDocsLanguageTabs>;
}) {
  switch (section.kind) {
    case 'prose':
      return <ProseSection section={section} />;
    case 'code':
      return <CodeSection section={section} />;
    case 'send-tabs':
      return <SendTabsSection section={section} languageTabs={languageTabs} />;
    case 'links':
      return <LinksSection section={section} />;
    case 'endpoints':
      return <EndpointsSection section={section} />;
    case 'table':
      return <TableSection section={section} />;
    default:
      return null;
  }
}

export default function DocsArticle() {
  const { slug = 'quickstart' } = useParams();
  const page = getDocsPage(slug);
  const toc = getDocsToc(slug);
  const sendUrl = mailSendUrl();
  const languageTabs = useMemo(() => buildDocsLanguageTabs(sendUrl), [sendUrl]);

  return (
    <DocsLayout toc={toc} title={page.title}>
      <article key={slug} className="space-y-8">
        <header>
          <h1 className="text-4xl tracking-tight font-medium leading-[1.05]">{page.title}</h1>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed max-w-2xl"><InlineText text={page.description} /></p>
        </header>

        {page.sections.map((section) => (
          <DocsSectionView key={section.id} section={section} languageTabs={languageTabs} />
        ))}
      </article>
    </DocsLayout>
  );
}
