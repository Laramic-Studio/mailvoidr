import { useImperativeHandle, forwardRef } from 'react';
import { act, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { HtmlBlockEditor } from './HtmlBlockEditor';

let type: (code: string) => void;
let starts: string[] = [];

vi.mock('../builder-context', () => ({ useBuilder: () => ({ variables: [] }) }));
vi.mock('./HtmlTools', () => ({ HtmlTools: () => null }));
vi.mock('./CodeEditor', async () => {
  const { useEffect } = await import('react');
  return {
    CodeEditor: forwardRef(function Fake({ initial, onChange }: { initial: string; onChange: (code: string) => void }, ref) {
      useImperativeHandle(ref, () => ({}));
      type = onChange;
      // eslint-disable-next-line react-hooks/exhaustive-deps
      useEffect(() => { starts.push(initial); }, []);
      return <p>editor</p>;
    }),
  };
});

it('keeps the editor while typing runs ahead, and begins again after an undo', async () => {
  starts = [];
  const view = (code: string) => <HtmlBlockEditor code={code} onChange={() => {}} />;
  const { rerender } = render(view(''));
  await screen.findByText('editor');
  act(() => { type('a'); type('ab'); });
  rerender(view('a'));
  rerender(view('ab'));
  expect(starts).toEqual(['']);
  rerender(view(''));
  expect(starts).toEqual(['', '']);
});
