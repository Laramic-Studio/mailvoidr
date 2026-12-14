import { describe, expect, it } from 'vitest';
import { mcpUrlFromApiUrl } from './mcp';

describe('mcpUrlFromApiUrl', () => {
  it('points at /mcp on the API host root', () => {
    expect(mcpUrlFromApiUrl('https://api.mailvoidr.com/api/v1')).toBe('https://api.mailvoidr.com/mcp');
    expect(mcpUrlFromApiUrl('https://api.mailvoidr.com/api/v1/')).toBe('https://api.mailvoidr.com/mcp');
    expect(mcpUrlFromApiUrl('http://ui.test/api/v1')).toBe('http://ui.test/mcp');
  });
});
