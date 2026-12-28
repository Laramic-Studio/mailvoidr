import { parseHTML } from 'linkedom';

/*
 * The browser features that `lib/email-builder` and MJML use, for Node. Import this before them.
 */

const page = (body: string) => parseHTML(`<!doctype html><html><head></head><body>${body}</body></html>`).document;

class NodeDOMParser {
  parseFromString(html: string) {
    return page(html);
  }
}

Object.assign(globalThis, {
  window: globalThis,
  document: { implementation: { createHTMLDocument: () => page('') } },
  DOMParser: NodeDOMParser,
  Node: { ELEMENT_NODE: 1, TEXT_NODE: 3 },
});
