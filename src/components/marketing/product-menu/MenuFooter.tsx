import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

/** The row of links along the bottom of the Product menu. */
export function MenuFooter({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#262626] pt-5 text-[13px]">
      <Link to="/features" role="menuitem" onClick={onNavigate} className="inline-flex items-center gap-1.5 text-white/85 transition-colors hover:text-primary">
        Every feature <ArrowRight className="h-3.5 w-3.5" />
      </Link>
      {[["/docs", "Docs"], ["/docs/api-reference", "API reference"], ["/pricing", "Pricing"]].map(([to, label]) => (
        <Link key={to} to={to} role="menuitem" onClick={onNavigate} className="text-white/50 transition-colors hover:text-white">
          {label}
        </Link>
      ))}
      <Link to="/status" role="menuitem" onClick={onNavigate} className="ml-auto inline-flex items-center gap-1.5 font-code text-[11px] text-white/45 transition-colors hover:text-white">
        Status
      </Link>
    </div>
  );
}
