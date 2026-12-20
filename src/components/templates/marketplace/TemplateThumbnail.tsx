import { useMemo } from 'react';
import { EMAIL_PREVIEW_SANDBOX, prepareEmailPreviewHtml } from '@/lib/email-utils';

/** The top of an email, shrunk so a full-width email fits. It is only a picture: no clicks, no focus, no scripts. */
export function TemplateThumbnail({ html }: { html: string | null }) {
  const doc = useMemo(() => (html ? prepareEmailPreviewHtml(html) : ''), [html]);

  return (
    <div aria-hidden className="relative h-full overflow-hidden rounded-t-[0.9rem] bg-white shadow-[0_10px_30px_-12px_rgb(0_0_0/0.28)] ring-1 ring-black/[0.05]">
      {doc ? (
        <iframe
          title=""
          tabIndex={-1}
          loading="lazy"
          scrolling="no"
          sandbox={EMAIL_PREVIEW_SANDBOX}
          referrerPolicy="no-referrer"
          srcDoc={doc}
          className="pointer-events-none h-[250%] w-[250%] origin-top-left scale-[0.4]"
        />
      ) : (
        <p className="grid h-full place-items-center text-[12.5px] text-neutral-500">No preview</p>
      )}
    </div>
  );
}
