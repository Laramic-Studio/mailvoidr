import { createContext, useContext } from 'react';
import type { BlockDrag } from '@/hooks/email-builder/useBlockDrag';
import type { EmailBuilderState } from '@/hooks/email-builder/useEmailBuilder';
import type { TemplateVariable } from '@/types';

export type Device = 'desktop' | 'phone';

export const startingDevice = (): Device => (window.innerWidth < 640 ? 'phone' : 'desktop');

export interface BuilderContextValue extends EmailBuilderState {
  drag: BlockDrag;
  device: Device;
  variables: TemplateVariable[];
}

export const BuilderContext = createContext<BuilderContextValue | null>(null);

export function useBuilder(): BuilderContextValue {
  const value = useContext(BuilderContext);
  if (!value) throw new Error('useBuilder needs an EmailBuilder around it.');
  return value;
}
