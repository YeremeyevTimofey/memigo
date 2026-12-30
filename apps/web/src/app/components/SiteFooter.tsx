import { ISSUES_URL, REPO_URL, repoFile } from '../lib/links';
import { NewTabLink } from './NewTabLink';

/** Where the code lives, how to report a problem, the licence. On every screen, including the start screen. */
export function SiteFooter() {
  return (
    <footer className="foot">
      <nav aria-label="About Memigo" className="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line py-3 text-[15px]">
        <span className="text-muted">Memigo is free and open source.</span>
        <NewTabLink href={REPO_URL}>Code on GitHub</NewTabLink>
        <NewTabLink href={ISSUES_URL}>Report a problem</NewTabLink>
        <NewTabLink href={repoFile('LICENSE')}>Licence</NewTabLink>
      </nav>
    </footer>
  );
}
