import { describe, expect, it } from 'vitest';
import { groupEvents, setEvents, summariseEvents, testEventFor } from './webhook-events';

const option = (key: string) => ({ key, label: key, dispatchable: true });

describe('webhook events', () => {
  it('groups by kind and keeps unknown kinds', () => {
    const groups = groupEvents([option('campaign.sent'), option('email.sent'), option('invoice.paid')]);
    expect(groups.map((group) => group.label)).toEqual(['Emails', 'Campaigns', 'Other']);
  });

  it('sums up what an endpoint gets', () => {
    expect(summariseEvents(['*'])).toBe('Every event');
    expect(summariseEvents(['email.sent'])).toBe('email.sent');
    expect(summariseEvents(['email.sent', 'email.opened', 'email.clicked'])).toBe('email.sent and 2 more');
  });

  it('adds and removes without repeats', () => {
    expect(setEvents(['a', 'b'], ['b', 'c'], true)).toEqual(['a', 'b', 'c']);
    expect(setEvents(['a', 'b'], ['b', 'c'], false)).toEqual(['a']);
  });

  it('tests with an event the endpoint gets', () => {
    expect(testEventFor(['*'])).toBe('email.delivered');
    expect(testEventFor(['campaign.sent'])).toBe('campaign.sent');
    expect(testEventFor([])).toBeUndefined();
  });
});
