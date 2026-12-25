import { describe, expect, it } from 'vitest';
import { appSnippet, envFile, SNIPPETS, testSettings, type SnippetLanguage } from './smtp-app-snippets';
import type { SandboxInbox } from '@/types';

const settings = testSettings({ smtp_host: 'smtp.test', smtp_port: 587, username: 'mv_user', password: 's3cret' } as SandboxInbox);

describe('SMTP snippets', () => {
  it('never puts the password in code shown on screen', () => {
    for (const lang of Object.keys(SNIPPETS) as SnippetLanguage[]) {
      const code = appSnippet(lang, settings);
      expect(code).toContain('smtp.test');
      expect(code).toContain('mv_user');
      expect(code).not.toContain('s3cret');
    }
  });

  it('turns on encryption, which the server requires to sign in', () => {
    expect(appSnippet('node', settings)).toContain('requireTLS: true');
    expect(appSnippet('python', settings)).toContain('smtp.starttls()');
  });

  it('copies the real password as environment variables', () => {
    expect(envFile(settings)).toContain('SMTP_PASS=s3cret');
    expect(envFile({ ...settings, live: true })).toContain('MAIL_PASSWORD=s3cret');
  });
});
