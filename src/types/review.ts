/** What a customer said about us, added in the admin portal. */
export interface Review {
  id: string;
  name: string;
  role: string | null;
  quote: string;
  photo_url: string | null;
}
