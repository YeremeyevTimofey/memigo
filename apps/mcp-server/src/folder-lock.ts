import { promises as fs } from 'node:fs';
import path from 'node:path';
import { DIR } from '@memigo/core';

const RETRY_MS = 10;
/** A write takes milliseconds. A lock this old was left by an agent that was stopped in the middle of one. */
const STALE_MS = 10_000;
/** How long an answer such as "no permission" may last before it is taken for the truth: Windows gives it for a file that is just being removed. */
const REFUSED_MS = 200;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Runs a job while no other agent writes to the folder. Every agent has a server of its own, and a change is "read the file,
 * then write it": two of them at the same moment would each keep only their own line and both say "saved".
 *
 * The lock is a file in the service folder. Where there is none yet (a folder that is not set up), or where no file can be
 * made, the job runs without it and says itself what is wrong.
 */
export async function withFolderLock<T>(root: string, job: () => Promise<T>): Promise<T> {
  const file = path.join(root, DIR.service, 'write.lock');
  const locked = await take(file);
  try {
    return await job();
  } finally {
    if (locked) await fs.rm(file, { force: true }).catch(() => undefined);
  }
}

async function take(file: string): Promise<boolean> {
  let seen = { lock: '', since: Date.now() };
  let refusedSince: number | null = null;
  for (;;) {
    try {
      await (await fs.open(file, 'wx')).close();
      return true;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code === 'ENOENT') return false;
      if (code !== 'EEXIST') {
        refusedSince ??= Date.now();
        if (Date.now() - refusedSince > REFUSED_MS) return false;
      } else {
        refusedSince = null;
        const found = await fs.stat(file).catch(() => null);
        if (!found) continue;
        const lock = `${found.ino} ${found.mtimeMs}`;
        if (lock !== seen.lock) seen = { lock, since: Date.now() };
        // How long we have looked at this same lock counts too: the clock of another computer that shares the folder may be ahead.
        if (Date.now() - Math.min(found.mtimeMs, seen.since) > STALE_MS) await fs.rm(file, { force: true }).catch(() => undefined);
      }
    }
    await pause(RETRY_MS);
  }
}
