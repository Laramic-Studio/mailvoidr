export interface BlogPostSummary {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string | null;
  read_minutes: number;
  published_at: string | null;
  /** An uploaded picture, when there is one. */
  cover_url: string | null;
  /** Which drawing to show when there is no picture. */
  cover_art: string | null;
}

export interface BlogPost extends BlogPostSummary {
  /** Rendered on the server from Markdown; raw HTML in the text is escaped there. */
  html: string;
}
