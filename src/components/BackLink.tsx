import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { FOCUS } from '@/components/avara/styles';
import { cn } from '@/lib/utils';

/** The way back to the list a page came from. Sits above the PageHeader. */
export function BackLink({ to, children }: { to: string; children: string }) {
  return (
    <Link to={to} className={cn('mb-3 inline-flex items-center gap-1.5 rounded-full text-[13px] text-muted-foreground transition-colors hover:text-foreground', FOCUS)}>
      <ArrowLeft className="h-3.5 w-3.5" />
      {children}
    </Link>
  );
}
