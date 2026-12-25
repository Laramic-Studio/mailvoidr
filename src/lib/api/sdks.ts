import { publicApi } from '@/lib/api';
import type { SdkAvailability } from '@/types/sdk';

/** Which SDKs can be installed today, set in the admin portal. */
export async function getSdkAvailability(): Promise<SdkAvailability> {
  const { data } = await publicApi.get<{ data: { slug: string; is_available: boolean }[] }>('/public/sdks');
  return Object.fromEntries(data.data.map((sdk) => [sdk.slug, sdk.is_available]));
}
