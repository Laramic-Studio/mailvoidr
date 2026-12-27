import { describe, expect, it } from 'vitest';
import { newTicketPath } from './support';

describe('newTicketPath', () => {
  it('opens an empty form', () => {
    expect(newTicketPath()).toBe('/dashboard/support?new=1');
  });

  it('carries the subject safely', () => {
    const url = new URL(newTicketPath('Could not load API keys & domains'), 'http://x.test');
    expect(url.searchParams.get('subject')).toBe('Could not load API keys & domains');
  });
});
