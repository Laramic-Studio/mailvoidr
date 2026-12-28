import { useMutation } from '@tanstack/react-query';
import { uploadTemplateImage } from '@/lib/api/templates';
import { toastError, toastFailure } from '@/lib/toast';

export const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif'];
const MAX_BYTES = 2 * 1024 * 1024;

/** Uploads a picture and hands back its address. The server checks the same limits again. */
export function useImageUpload(onUploaded: (url: string) => void) {
  const { mutate, isPending } = useMutation({
    mutationFn: uploadTemplateImage,
    onSuccess: ({ url }) => onUploaded(url),
    onError: (error) => toastError(error, 'Could not upload the image.'),
  });

  const upload = (file: File) => {
    if (!IMAGE_TYPES.includes(file.type)) toastFailure('Use a PNG, JPG or GIF image.');
    else if (file.size > MAX_BYTES) toastFailure('Images can be up to 2 MB.');
    else mutate(file);
  };

  return { upload, uploading: isPending };
}
