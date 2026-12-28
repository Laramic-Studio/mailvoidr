/** Where a new HTML email begins: the parts every inbox needs, and one line to write over. */
export const HTML_START = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
  </head>
  <body style="margin:0; padding:24px 12px; background:#f4f4f3;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px; background:#ffffff; border-radius:12px;">
            <tr>
              <td style="padding:32px; font-family:Arial, sans-serif; font-size:16px; line-height:1.6; color:#1a1a19;">
                Write your email here.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;

/** Gmail hides everything after this much HTML behind a link. */
const GMAIL_LIMIT = 102 * 1024;

/** What would go wrong in an inbox, in words. */
export function htmlProblems(html: string): string[] {
  const problems: string[] = [];
  const size = new Blob([html]).size;
  if (size > GMAIL_LIMIT) problems.push(`This is ${Math.round(size / 1024)} KB. Gmail cuts off emails over 102 KB.`);
  if (/<script\b/i.test(html)) problems.push('Inboxes remove scripts.');
  if (/<(form|iframe|video)\b/i.test(html)) problems.push('Most inboxes do not show forms, videos or embedded pages.');
  if (/<img\b[^>]*\bsrc\s*=\s*["']?data:/i.test(html)) problems.push('Gmail does not show pictures written into the HTML. Upload them instead.');
  return problems;
}
