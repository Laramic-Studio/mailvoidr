import { publicApi } from '@/lib/api';
import type { BlogPost, BlogPostSummary } from '@/types/blog';

export async function listBlogPosts(): Promise<BlogPostSummary[]> {
  const { data } = await publicApi.get<{ data: BlogPostSummary[] }>('/public/blog');
  return data.data;
}

export async function getBlogPost(slug: string): Promise<BlogPost> {
  const { data } = await publicApi.get<{ data: BlogPost }>(`/public/blog/${encodeURIComponent(slug)}`);
  return data.data;
}
