import { TRAY } from '@/components/avara/styles';
import { cn } from '@/lib/utils';

/** How wide an email is on a phone. */
export const PHONE_WIDTH = 375;

/** A floating side panel. Below the `xl` width it is a sheet that `open` brings up from the bottom. */
export const sidePanel = (side: 'left' | 'right', open: boolean) =>
  cn(
    TRAY,
    'absolute inset-x-2 bottom-[68px] z-30 mx-auto max-h-[56%] max-w-md flex-col overflow-hidden xl:mx-0 xl:flex xl:max-h-[calc(100%-2rem)]',
    side === 'left' ? 'xl:inset-x-auto xl:bottom-auto xl:left-4 xl:top-4 xl:w-[272px]' : 'xl:inset-x-auto xl:bottom-auto xl:right-4 xl:top-4 xl:w-[300px]',
    open ? 'flex' : 'hidden',
  );
