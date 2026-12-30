import { Link } from 'react-router-dom';

interface LogoProps {
  /** Just the mark, larger, without the name beside it. */
  small?: boolean;
  className?: string;
  to?: string;
  onClick?: () => void;
  'aria-label'?: string;
}

export function Logo({
  small = false,
  className = '',
  to = '/',
  onClick,
  'aria-label': ariaLabel,
}: LogoProps) {
  const content = (
    <>
      {small ? (
        <img src="/logo/mark-green.svg" alt="Mailvoidr" className="h-10 w-10" />
      ) : (
        <img src="/logo/favicon-32x32.png" alt="Mailvoidr" className="w-6 h-6" />
      )}
      {!small && (
        <span className="text-[15px] font-sora font-semibold tracking-[0.03em] md:text-[17px]">
          Mailvoidr<span className="text-primary">.</span>
        </span>
      )}
    </>
  );

  const sharedClassName = `inline-flex items-center gap-2 group ${small ? 'justify-center' : ''} ${className}`;

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        data-testid="brand-logo"
        aria-label={ariaLabel}
        className={sharedClassName}
      >
        {content}
      </button>
    );
  }

  return (
    <Link to={to} data-testid="brand-logo" className={sharedClassName}>
      {content}
    </Link>
  );
}
