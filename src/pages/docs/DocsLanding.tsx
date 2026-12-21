import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { TRAY, WELL } from '@/components/avara/styles';
import { BODY, SECTION_TITLE } from '@/components/docs/styles';
import { DocsLayout } from '@/components/layouts/DocsLayout';
import { CodePanel } from '@/components/avara/CodePanel';
import { DOCS_LANDING, DOCS_LANDING_TILES, DOCS_QUICKSTART_CURL } from '@/content/docs/landing';
import { cn } from '@/lib/utils';

export default function DocsLanding() {
  return (
    <DocsLayout>
      <header>
        <h1 className="text-balance text-[clamp(2.4rem,4.6vw,3.6rem)] font-normal leading-[1.04] tracking-[-0.04em]">{DOCS_LANDING.title}</h1>
        <p className="mt-5 max-w-2xl text-pretty text-[17px] leading-relaxed text-muted-foreground">{DOCS_LANDING.subtitle}</p>
      </header>

      <section className="mt-14">
        <h2 className={SECTION_TITLE}>{DOCS_LANDING.quickstartLabel}</h2>
        <p className={cn('mt-2', BODY)}>{DOCS_LANDING.quickstartNote}</p>
        <CodePanel language="bash" filename="request.sh" className="mt-5" code={DOCS_QUICKSTART_CURL} />
      </section>

      {/* SDK install card and language grid: restore when packages publish. */}

      <section className="mt-14">
        <h2 className={SECTION_TITLE}>Pick your starting point</h2>
        <ul className={cn(TRAY, 'mt-5 grid gap-1 p-2 sm:grid-cols-2')}>
          {DOCS_LANDING_TILES.map((t) => (
            <li key={t.title}>
              <Link
                to={t.to}
                className="group flex h-full items-start gap-3.5 rounded-[1.25rem] px-4 py-3.5 outline-none transition-colors hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.04]"
              >
                <span className={cn(WELL, 'grid h-8 w-8 shrink-0 place-items-center rounded-full text-primary')}>
                  <t.icon className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14.5px]">{t.title}</span>
                  <span className="mt-0.5 block text-[13px] text-muted-foreground">{t.desc}</span>
                </span>
                <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </DocsLayout>
  );
}
