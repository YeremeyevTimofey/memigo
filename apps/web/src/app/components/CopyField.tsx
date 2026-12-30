import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { copyText } from '../lib/clipboard';
import { cn } from '../lib/cn';
import { Button } from './ui/button';

/** A line the person copies into their agent. Monospace is reserved for exactly this. `main` makes it the main action of the screen. */
export function CopyField({ text, label = 'Copy', main, className }: { text: string; label?: string; main?: boolean; className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (await copyText(text)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };
  return (
    <div className={cn('@container rounded-md border-[1.5px] border-line-control bg-surface p-2', className)}>
      <div className="flex flex-col gap-2 @xs:flex-row @xs:items-center">
        <code className="min-w-0 flex-1 text-balance break-words px-2 py-1">{text}</code>
        <Button variant={main ? 'primary' : 'secondary'} onClick={copy} aria-label={`${label}: ${text}`}>
          {copied ? <Check size={20} aria-hidden /> : <Copy size={20} aria-hidden />}
          <span aria-live="polite">{copied ? 'Copied' : label}</span>
        </Button>
      </div>
    </div>
  );
}
