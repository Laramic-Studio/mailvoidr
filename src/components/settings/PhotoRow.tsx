import { useRef, type ChangeEvent } from 'react';
import { Upload } from 'lucide-react';
import { PillButton } from '@/components/avara/PillButton';
import { UserAvatar } from '@/components/BoringAvatar';
import { Avatar, AvatarImage } from '@/components/ui/avatar';
import { useSettingsMutations } from '@/hooks/useSettings';
import { report } from '@/lib/report';
import { toastFailure } from '@/lib/toast';
import type { SettingsSnapshot } from '@/types';

const TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_BYTES = 2 * 1024 * 1024;

/** The profile photo. Uploading and removing save straight away. */
export function PhotoRow({ profile }: { profile: SettingsSnapshot['profile'] }) {
  const { uploadAvatar, deleteAvatar } = useSettingsMutations();
  const fileRef = useRef<HTMLInputElement>(null);

  const upload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!TYPES.includes(file.type)) return toastFailure('Choose a JPEG, PNG, WebP or GIF image.');
    if (file.size > MAX_BYTES) return toastFailure('The image must be 2 MB or smaller.');
    void report(() => uploadAvatar.mutateAsync(file), 'Photo updated.', 'Could not upload your photo.');
  };

  return (
    <div className="flex items-center gap-4 px-6 pb-5">
      {profile.avatar_url ? (
        <Avatar className="h-16 w-16">
          <AvatarImage src={profile.avatar_url} alt="Your photo" className="object-cover" />
        </Avatar>
      ) : (
        <UserAvatar name={profile.email} size={64} />
      )}
      <div className="min-w-0">
        <div className="flex flex-wrap gap-2">
          <PillButton icon={Upload} busy={uploadAvatar.isPending} disabled={uploadAvatar.isPending} onClick={() => fileRef.current?.click()}>
            Upload photo
          </PillButton>
          {profile.avatar_url && (
            <PillButton
              busy={deleteAvatar.isPending}
              disabled={deleteAvatar.isPending}
              onClick={() => void report(() => deleteAvatar.mutateAsync(), 'Photo removed.', 'Could not remove your photo.')}
            >
              Remove
            </PillButton>
          )}
        </div>
        <p className="mt-2 text-[12.5px] text-muted-foreground">Square images work best. 2 MB at most.</p>
      </div>
      <input ref={fileRef} type="file" accept={TYPES.join(',')} aria-label="Profile photo" className="hidden" onChange={upload} />
    </div>
  );
}
