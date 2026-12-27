import { useState, type ClipboardEvent } from 'react';
import { addScreenshots } from '@/lib/screenshots';
import { toastFailure } from '@/lib/toast';

/** The screenshots picked for a message. Put `onPaste` on the form, so a copied one can be pasted in. */
export function useScreenshots() {
  const [images, setImages] = useState<File[]>([]);

  const add = (files: File[]) => {
    const result = addScreenshots(images, files);
    setImages(result.images);
    if (result.problem) toastFailure(result.problem);
  };

  const onPaste = (event: ClipboardEvent) => {
    // Word and Excel copy a picture along with the text. The text is what they mean.
    if (event.clipboardData.getData('text/plain')) return;
    const pasted = Array.from(event.clipboardData.files);
    if (pasted.length === 0) return;
    event.preventDefault();
    add(pasted);
  };

  return { images, add, onPaste, remove: (image: File) => setImages(images.filter((item) => item !== image)), clear: () => setImages([]) };
}

export type Screenshots = ReturnType<typeof useScreenshots>;
