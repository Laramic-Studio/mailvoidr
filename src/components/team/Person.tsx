import { UserAvatar } from '@/components/BoringAvatar';

/** A face, a name and an email. `phoneNote` stands in for a column that phones have no room for. */
export function Person({ name, email, phoneNote }: { name?: string | null; email: string; phoneNote: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar name={email} size={34} />
      <div className="min-w-0">
        <p className="truncate text-[13.5px] font-medium">{name || email}</p>
        {name && <p className="truncate text-[12.5px] text-muted-foreground">{email}</p>}
        <p className="truncate text-[12.5px] text-muted-foreground sm:hidden">{phoneNote}</p>
      </div>
    </div>
  );
}
