import { Link } from 'react-router-dom';
import { Logo } from '@/components/Logo';
import { HalftoneScene } from '@/components/connect/HalftoneScene';

/**
 * The page an AI app sends people to when they connect it to Mailvoidr:
 * the consent card in the middle and a dotted landscape along the bottom.
 */
export function ConnectLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark flex min-h-screen flex-col bg-black text-foreground">
      <header className="mx-auto flex w-full max-w-[1120px] items-center justify-between px-6 py-7 md:px-10">
        <Logo />
        <Link to="/dashboard" className="text-[13px] text-white/45 transition-colors hover:text-white">
          ← Back to dashboard
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-12">
        <div className="w-full max-w-[440px]">{children}</div>
      </main>

      <HalftoneScene className="h-[200px] md:h-[300px]" />
    </div>
  );
}
