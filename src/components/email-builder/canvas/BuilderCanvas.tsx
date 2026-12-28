import { useBuilder } from '../builder-context';
import { PHONE_WIDTH } from '../layout';
import { BlockList } from './BlockList';
import { EmailPaper } from './EmailPaper';

/** The email on its own background, the way it will be read. */
export function BuilderCanvas() {
  const { doc, device, drag, select } = useBuilder();
  return (
    <div
      ref={drag.scrollRef}
      data-testid="email-canvas"
      onPointerDown={() => select(null)}
      className="absolute inset-0 overflow-y-auto px-4 pb-32 pt-20 xl:pb-16 xl:pl-[304px] xl:pr-[332px]"
    >
      <EmailPaper doc={doc} width={device === 'phone' ? PHONE_WIDTH : doc.theme.width}>
        <BlockList blocks={doc.blocks} theme={doc.theme} />
      </EmailPaper>
    </div>
  );
}
