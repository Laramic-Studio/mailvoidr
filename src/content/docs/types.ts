export interface DocsTocItem {
  id: string;
  title: string;
}

export interface DocsCallout {
  title: string;
  body: string;
  link?: { to: string; label: string };
}

export interface DocsLinkItem {
  href: string;
  label: string;
}

export interface DocsEndpoint {
  method: 'GET' | 'POST';
  path: string;
  description?: string;
}

/** Text fields may mark inline code with backticks. */
export type DocsSection =
  | {
      id: string;
      title: string;
      kind: 'endpoints';
      body?: string;
      endpoints: DocsEndpoint[];
    }
  | {
      id: string;
      title: string;
      kind: 'prose';
      paragraphs: string[];
      callout?: DocsCallout;
    }
  | {
      id: string;
      title: string;
      kind: 'code';
      body?: string;
      language: string;
      code: string;
    }
  | {
      id: string;
      title: string;
      kind: 'send-tabs';
      body?: string;
    }
  | {
      id: string;
      title: string;
      kind: 'links';
      body?: string;
      links: DocsLinkItem[];
    }
  | {
      id: string;
      title: string;
      kind: 'table';
      body?: string;
      columns: string[];
      rows: string[][];
      /** One page per row, linked from its first cell. */
      rowLinks?: string[];
    };

export interface DocsPage {
  title: string;
  description: string;
  sections: DocsSection[];
}
