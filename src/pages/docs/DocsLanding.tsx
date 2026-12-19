import { DocsLayout } from '@/components/layouts/DocsLayout';
import { CodeBlock } from '@/components/ui/code-block';
import {
  DOCS_LANDING,
  DOCS_LANDING_TILES,
  DOCS_QUICKSTART_CURL,
} from '@/content/docs/landing';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function DocsLanding() {
  return (
    <DocsLayout>
      <div>
        <span className="label-mono">Documentation</span>
        <h1 className="mt-3 text-5xl tracking-tight font-medium leading-[1]">{DOCS_LANDING.title}</h1>
        <p className="mt-5 text-lg text-muted-foreground max-w-2xl">{DOCS_LANDING.subtitle}</p>

        <h2 className="mt-12 text-2xl tracking-tight font-medium">{DOCS_LANDING.quickstartLabel}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{DOCS_LANDING.quickstartNote}</p>
        <CodeBlock language="bash" filename="request.sh" className="mt-4" code={DOCS_QUICKSTART_CURL} />

        {/*
        SDK install card — restore when packages publish.
        <div className="mt-10 border border-border bg-card p-6">...</div>
        <div className="mt-16 grid sm:grid-cols-3 ...">SDK language grid</div>
        */}

        <h2 className="mt-16 text-2xl tracking-tight font-medium">Pick your starting point</h2>
        <div className="mt-5 grid sm:grid-cols-2 gap-px overflow-hidden rounded-lg bg-border border border-border">
          {DOCS_LANDING_TILES.map((t) => (
            <Link key={t.title} to={t.to} className="group flex items-start gap-3 bg-card p-5 transition-colors hover:bg-accent">
              <t.icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <h3 className="text-[15px] font-medium leading-tight tracking-tight">{t.title}</h3>
                <p className="mt-1.5 text-[13px] text-muted-foreground">{t.desc}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground" />
            </Link>
          ))}
        </div>
      </div>
    </DocsLayout>
  );
}
