import { cn } from '../lib/cn';

/** The mark: a gold bookmark with a face, the friend who remembers how you work. Same paths as scripts/assets/brand.ts, same look as on the site (brand.css). */
export function LogoMark({ size = 27, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden className={cn('mark', className)}>
      <path className="mark-body" d="M7 2h10a3 3 0 0 1 3 3v15.6c0 1.1-1.2 1.7-2.1 1.1L12 17.6l-5.9 4.1C5.2 22.3 4 21.7 4 20.6V5a3 3 0 0 1 3-3z" />
      <path className="mark-eyes" d="M7.7 8.2a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0zM13.7 8.2a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0-2.6 0z" />
      <path className="mark-smile" d="M8.54 12.085A4.514 4.514 0 0 0 15.46 12.085A.6.6 0 0 0 14.54 11.315A3.314 3.314 0 0 1 9.46 11.315A.6.6 0 0 0 8.54 12.085z" />
    </svg>
  );
}

export const Wordmark = ({ className }: { className?: string }) => (
  <span className={cn('wordmark inline-flex items-center gap-2.5 text-[1.375rem] leading-[1.4] font-semibold tracking-[-0.025em] text-ink', className)}>
    <LogoMark />
    <span className="name">Memigo</span>
  </span>
);
