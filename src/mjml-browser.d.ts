declare module 'mjml-browser' {
  export default function mjml2html(mjml: string, options?: { validationLevel?: 'strict' | 'soft' | 'skip' }): { html: string; errors: { formattedMessage: string }[] };
}
