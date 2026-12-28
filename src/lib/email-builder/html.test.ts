import { describe, expect, it } from 'vitest';
import { HTML_START, htmlProblems } from './html';

describe('htmlProblems', () => {
  it('has nothing to say about the email we start people with', () => {
    expect(htmlProblems(HTML_START)).toEqual([]);
  });

  it('points out what an inbox drops or cuts off', () => {
    expect(htmlProblems('<script>x</script>')).toHaveLength(1);
    expect(htmlProblems('<img alt="" src="data:image/png;base64,AA">')[0]).toContain('Gmail');
    expect(htmlProblems('<form></form>')[0]).toContain('forms');
    expect(htmlProblems('a'.repeat(103 * 1024))[0]).toContain('103 KB');
  });
});
