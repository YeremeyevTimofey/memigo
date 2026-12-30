import { FolderPicture } from '../components/FolderPicture';
import { Wordmark } from '../components/Logo';
import { SiteFooter } from '../components/SiteFooter';
import { Button } from '../components/ui/button';

/** §4.4: no folder access in this browser. Say why, and offer the demo, which works everywhere. */
export function UnsupportedScreen() {
  return (
    <div className="start-page">
      <main>
        <Wordmark />
        <div className="start">
          <div className="appear">
            <h1 className="t-start">This browser can’t open a folder yet</h1>
            <p className="mt-5">
              Memigo saves your knowledge base as ordinary files in a folder on your computer. Browsers can only allow that in Chrome, Edge and other Chromium-based browsers on a computer. Firefox, Safari and phones can’t.
            </p>
            <p className="mt-3">You do not need this page to use Memigo: connect your AI agent and it sets everything up for you. The app is only for looking at your processes and editing them, in Chrome or Edge.</p>
            <p className="mt-3">You can also look around: the example below is a filled-in knowledge base that works in any browser, and nothing in it is saved.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild>
                <a href="/app?demo=1">See a filled example</a>
              </Button>
              <Button asChild variant="secondary">
                <a href="/install">Connect your agent</a>
              </Button>
              <Button asChild variant="secondary">
                <a href="/">Back to the home page</a>
              </Button>
            </div>
          </div>
          <FolderPicture />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
