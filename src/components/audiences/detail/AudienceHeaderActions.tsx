import { Download, Plus, Upload } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';

export function AudienceHeaderActions({ onAdd, onImport, onExport }: { onAdd: () => void; onImport: () => void; onExport: () => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <PillButton icon={Download} onClick={onExport}>Export</PillButton>
      <PillButton icon={Upload} onClick={onImport} data-testid="audience-import">Import</PillButton>
      <PillButton primary icon={Plus} onClick={onAdd} data-testid="subscriber-add">Add subscriber</PillButton>
    </div>
  );
}
