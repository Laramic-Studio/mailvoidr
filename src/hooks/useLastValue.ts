import { useState } from 'react';

/** The last value that was set, so a dialog keeps its content on screen while it closes. */
export function useLastValue<T>(value: T | null | undefined): T | null {
  const [last, setLast] = useState<T | null>(value ?? null);
  if (value != null && value !== last) setLast(value);
  return value ?? last;
}
