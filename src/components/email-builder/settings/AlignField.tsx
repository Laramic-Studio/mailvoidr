import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';
import { PillTabs } from '@/components/avara/PillTabs';
import type { Align } from '@/lib/email-builder/types';

const OPTIONS = [
  { value: 'left', label: '', ariaLabel: 'Left', icon: <AlignLeft className="h-4 w-4" /> },
  { value: 'center', label: '', ariaLabel: 'Center', icon: <AlignCenter className="h-4 w-4" /> },
  { value: 'right', label: '', ariaLabel: 'Right', icon: <AlignRight className="h-4 w-4" /> },
];

export function AlignField({ value, onChange }: { value: Align; onChange: (value: Align) => void }) {
  return <PillTabs fullWidth label="Position" items={OPTIONS} value={value} onChange={(next) => onChange(next as Align)} />;
}
