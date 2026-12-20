import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { FOCUS, SOFT, WELL } from "./styles";

/** A rounded search box with a clear button. Adapted from Avara UI (MIT). */
export function SearchField({
  value,
  onChange,
  placeholder,
  className,
  testId,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
  testId?: string;
}) {
  return (
    <label
      className={cn(
        "flex h-11 min-w-0 items-center gap-2.5 rounded-full px-4 text-[13.5px] transition-shadow duration-300 focus-within:ring-2 focus-within:ring-ring/30",
        SOFT,
        WELL,
        className,
      )}
    >
      <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
      <input
        type="search"
        data-testid={testId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange("")}
          className={cn("grid h-5 w-5 shrink-0 place-items-center rounded-full text-muted-foreground hover:text-foreground", FOCUS)}
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </label>
  );
}
