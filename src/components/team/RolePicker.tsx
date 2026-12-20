import { Link } from 'react-router-dom';
import { FormSelect } from '@/components/form/FormSelect';
import { roleNote } from '@/lib/team-roles';
import type { WorkspaceRoleOption } from '@/types';

/** Chooses a role and says what it can do. A plan without roles only has one to offer. */
export function RolePicker({ roles, value, onChange, locked, testId }: { roles: WorkspaceRoleOption[]; value: string; onChange: (role: string) => void; locked?: boolean; testId: string }) {
  const single = roles.length <= 1;

  return (
    <div className="text-[13px]">
      <p className="mb-1.5">Role</p>
      <FormSelect data-testid={testId} ariaLabel="Role" value={value} onValueChange={onChange} options={roles} disabled={locked || single} />
      <p className="mt-2 px-4 text-[12.5px] leading-relaxed text-muted-foreground">{roleNote(value)}</p>
      {single && (
        <p className="mt-1 px-4 text-[12.5px] text-muted-foreground">
          Other roles come with the Growth plan.{' '}
          <Link to="/dashboard/billing" className="text-foreground underline underline-offset-4">
            View plans
          </Link>
        </p>
      )}
    </div>
  );
}
