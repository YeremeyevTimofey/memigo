import { Folder, History, Puzzle, RefreshCw, UserRound } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { useApp } from '../context';
import type { Route } from '../nav';
import { Button, buttonVariants } from './ui/button';
import { HistoryDialog } from './HistoryDialog';
import { Wordmark } from './Logo';

const TABS = [
  { label: 'Profile', Icon: UserRound, route: { screen: 'profile' } },
  { label: 'Skills', Icon: Puzzle, route: { screen: 'skills' } },
] as const;

/** The side column: the sections, and the folder that is open. On a phone it is a line at the top and a bar at the bottom. */
export function Header({ route }: { route: Route }) {
  const { store, loading, refresh, go } = useApp();
  const [historyOpen, setHistoryOpen] = useState(false);
  const current = TABS.findIndex((tab) => tab.route.screen === (route.screen === 'process' ? 'profile' : route.screen));
  const demo = store.mode === 'demo';

  return (
    <header className="side panel">
      <button type="button" onClick={() => go({ screen: 'profile' })} className="side-brand" aria-label="Memigo, go to your profile">
        <Wordmark />
      </button>
      <nav aria-label="Main" className="side-nav" style={{ '--at': current, '--of': TABS.length } as CSSProperties}>
        <span className="side-here" aria-hidden />
        {TABS.map(({ label, Icon, route: to }, i) => (
          <button key={label} type="button" onClick={() => go(to)} aria-current={i === current ? 'page' : undefined}>
            <span className="icon">
              <Icon size={20} aria-hidden />
            </span>
            {label}
          </button>
        ))}
      </nav>
      <div className="side-foot">
        {demo ? (
          // What this is, on every screen: the example, not the person's own base.
          <div className="side-note">
            <b>Example: Sarah</b> <p>A fictional person. Changes you try here are not saved.</p>
          </div>
        ) : null}
        <div className="side-tools">
          {demo ? null : (
            <>
              <span className="folder" title={store.label}>
                <Folder size={18} aria-hidden className="shrink-0" />
                <span className="truncate">{store.label}</span>
              </span>
              <Button variant="ghost" onClick={() => void refresh()} aria-label="Refresh from the folder" title="Refresh from the folder">
                <RefreshCw size={20} aria-hidden className={loading ? 'animate-spin motion-reduce:animate-none' : ''} />
                <span className="word">Refresh</span>
              </Button>
            </>
          )}
          <Button variant="ghost" onClick={() => setHistoryOpen(true)} aria-label="Change history" title="Change history">
            <History size={20} aria-hidden />
            <span className="word">History</span>
          </Button>
          {demo ? (
            // The way to begin, always in the same place: it opens the folder choice.
            <a href="/app" className={buttonVariants()} aria-label="Start with my folder">
              <Folder size={20} aria-hidden />
              <span>
                Start<span className="word"> with my folder</span>
              </span>
            </a>
          ) : null}
        </div>
      </div>
      <HistoryDialog open={historyOpen} onOpenChange={setHistoryOpen} />
    </header>
  );
}
