import { useEmailPreview } from '@/hooks/email-builder/useEmailPreview';
import { useBuilder } from '../builder-context';
import { PreviewFrame } from './PreviewFrame';

/** The finished email, exactly as it is sent, with example values in place of the variables. */
export function PreviewPane({ subject }: { subject: string }) {
  const { doc, device, variables } = useBuilder();
  return <PreviewFrame device={device} {...useEmailPreview(doc, subject, variables)} />;
}
