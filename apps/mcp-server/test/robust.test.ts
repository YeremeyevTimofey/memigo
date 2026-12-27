import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { applyPlan, planScaffold } from '@memigo/core';
import { afterEach, describe, expect, it } from 'vitest';
import { checkReport } from '../src/check';
import { createContext } from '../src/context';
import { NodeStore } from '../src/node-store';
import { createMemigoServer } from '../src/server';

// Damaged files, very large files and two agents at once: the server has to stay useful and must not lose anything.

const TODAY = new Date().toISOString().slice(0, 10);
const cleanup: (() => unknown)[] = [];
afterEach(async () => {
  for (const job of cleanup.splice(0).reverse()) await job();
});

async function folder(scaffold = true): Promise<string> {
  const dir = mkdtempSync(path.join(tmpdir(), 'memigo-robust-'));
  cleanup.push(() => rmSync(dir, { recursive: true, force: true }));
  if (scaffold) {
    const store = new NodeStore(dir);
    await store.init();
    await applyPlan(store, await planScaffold(store, TODAY));
  }
  return dir;
}

/** One agent with a server of its own, as every agent has. Call it twice for two agents on the same folder. */
async function agent(dir: string) {
  const ctx = createContext(dir);
  const server = createMemigoServer(ctx);
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test', version: '0' });
  await Promise.all([server.connect(a), client.connect(b)]);
  cleanup.push(async () => {
    await client.close();
    ctx.ready?.search.close();
  });
  return async (name: string, args: Record<string, unknown> = {}) => {
    const res = (await client.callTool({ name, arguments: args })) as { content: { text: string }[]; isError?: boolean };
    return { text: res.content.map((c) => c.text).join('\n'), isError: Boolean(res.isError) };
  };
}

const report = { title: 'Weekly client report', frequency: 'weekly', minutes_per_run: 40, automation: 'ready', what: 'A one-page summary for each client.', steps: ['Pull numbers', 'Write summary'] };
const SLUG = 'weekly-client-report';

describe('two agents on one folder', () => {
  it('writing at the same moment, neither loses a correction or a run', async () => {
    const dir = await folder();
    const [one, two] = [await agent(dir), await agent(dir)];
    expect((await one('memigo_add_process', report)).isError).toBe(false);
    const jobs = [one, two].flatMap((call, who) =>
      Array.from({ length: 6 }, (_, i) => [call('memigo_record_correction', { slug: SLUG, note: `Note ${who}-${i}.` }), call('memigo_log_run', { slug: SLUG })]).flat(),
    );
    const answers = await Promise.all(jobs);
    expect(answers.filter((r) => r.isError).map((r) => r.text)).toEqual([]);
    const saved = readFileSync(path.join(dir, 'processes', SLUG, 'corrections.md'), 'utf8');
    for (const who of [0, 1]) for (let i = 0; i < 6; i++) expect(saved).toContain(`Note ${who}-${i}.`);
    expect(readFileSync(path.join(dir, 'processes', SLUG, 'process.md'), 'utf8')).toMatch(/^runs: 12$/m);
    expect(readdirSync(path.join(dir, '.memigo')).filter((f) => f.includes('lock'))).toEqual([]);
  });

  it('a lock left behind by an agent that was stopped does not block the next one for good', async () => {
    const dir = await folder();
    const call = await agent(dir);
    const lock = path.join(dir, '.memigo', 'write.lock');
    writeFileSync(lock, '');
    utimesSync(lock, new Date(0), new Date(0));
    expect((await call('memigo_add_process', report)).isError).toBe(false);
    expect(existsSync(lock)).toBe(false);
  }, 20_000);

  it('a lock is never put into a folder that is not a base', async () => {
    const dir = await folder(false);
    const call = await agent(dir);
    expect((await call('memigo_init', { confirm: false })).isError).toBe(true);
    expect(readdirSync(dir)).toEqual([]);
  });
});

describe('very large files', () => {
  it('a search stays fast in a long note that is full of the word', async () => {
    const dir = await folder();
    writeFileSync(path.join(dir, 'transcript.md'), 'word report '.repeat(90_000));
    const call = await agent(dir);
    const started = performance.now();
    const found = await call('memigo_search', { query: 'report' });
    expect(found.text).toContain('transcript.md');
    expect(found.text).toMatch(/word \[report\] word/);
    expect(performance.now() - started).toBeLessThan(5000);
  }, 60_000);

  it('the excerpt shows the place where the words stand together, with every form of the word marked', async () => {
    const dir = await folder();
    const filler = 'Nothing to see in this sentence at all. '.repeat(40);
    writeFileSync(path.join(dir, 'notes.md'), `# Notes\n\nThe budget comes first. ${filler}\nMarco approves the Budgets for Café Ünal in March. ${filler}`);
    const call = await agent(dir);
    expect((await call('memigo_search', { query: 'budget cafe unal' })).text).toMatch(/… .*Marco approves the \[Budgets\] for \[Café\] \[Ünal\] in March\..* …/);
    expect((await call('memigo_search', { query: 'notes' })).text).toMatch(/# \[Notes\] The budget comes first/);
  });

  it('reading a huge file gives the beginning and says so', async () => {
    const dir = await folder();
    writeFileSync(path.join(dir, 'huge.md'), 'One line of a long transcript.\n'.repeat(40_000));
    writeFileSync(path.join(dir, 'long.md'), 'One line of a normal note.\n'.repeat(1000));
    const call = await agent(dir);
    const huge = await call('memigo_read', { path: 'huge.md' });
    expect(huge.isError).toBe(false);
    expect(huge.text.length).toBeLessThan(61_000);
    expect(huge.text).toMatch(/One line of a long transcript\.\n\n\(This file is long: these are the first [\d,]+ of 1,240,000 characters\. Use memigo_search to find the part you need\.\)$/);
    expect((await call('memigo_read', { path: 'long.md' })).text).toBe('One line of a normal note.\n'.repeat(1000));
  });
});

describe('damaged files', () => {
  it('the overview names a file that cannot be read, instead of leaving it out without a word', async () => {
    const dir = await folder();
    const call = await agent(dir);
    await call('memigo_add_process', report);
    expect((await call('memigo_overview')).text).not.toContain('cannot be read');
    const file = path.join(dir, 'processes', SLUG, 'process.md');
    writeFileSync(file, readFileSync(file, 'utf8').replace('title: Weekly client report', 'title: [Weekly client report'));
    writeFileSync(path.join(dir, 'profile.md'), '---\nname: [Sarah\n---\n\n# Me\n');
    const overview = (await call('memigo_overview')).text;
    expect(overview).toMatch(/processes\/weekly-client-report\/process\.md cannot be read/);
    expect(overview).toMatch(/profile\.md cannot be read/);
    expect(overview).not.toContain('profile not filled in yet');
    const asked = await call('memigo_get_process', { slug: SLUG });
    expect(asked.isError).toBe(true);
    expect(asked.text).toMatch(/process\.md cannot be read/);
    expect(asked.text).not.toContain('There is no process');
  });

  it('a damaged search index is made again from the files', async () => {
    const dir = await folder();
    writeFileSync(path.join(dir, 'kiwi.md'), '# Kiwi\n\nThe kiwi account renews in March.\n');
    const index = path.join(dir, '.memigo', 'index.sqlite');
    writeFileSync(index, 'garbage'.repeat(2000));
    const call = await agent(dir);
    const found = await call('memigo_search', { query: 'kiwi renews' });
    expect(found.text).toContain('kiwi.md');
    expect(found.text).not.toContain('Basic search');
    expect(readFileSync(index).subarray(0, 15).toString()).toBe('SQLite format 3');
  });

  it('an index that gets damaged in the middle of the file is made again too', async () => {
    const dir = await folder();
    for (let i = 0; i < 60; i++) writeFileSync(path.join(dir, `n${i}.md`), `# Note ${i}\n\n${`kiwi account ${i} renews `.repeat(80)}\n`);
    const first = createContext(dir);
    await first.ready!.search.sync();
    first.ready!.search.close();
    const index = path.join(dir, '.memigo', 'index.sqlite');
    const bytes = readFileSync(index);
    bytes.fill(0x5a, 4096, bytes.length); // the header stays good, every page after the first is broken
    writeFileSync(index, bytes);
    const call = await agent(dir);
    const found = await call('memigo_search', { query: 'kiwi renews' });
    expect(found.isError, found.text).toBe(false);
    expect(found.text).toContain('8 results');
    expect(found.text).not.toContain('Basic search');
  });
});

describe('--check', () => {
  it('a new, empty folder is fine: no word about a broken search, and no failure', async () => {
    const dir = await folder(false);
    const { ok, lines } = await checkReport(createContext(dir));
    const text = lines.join('\n');
    expect(text).toMatch(/Memigo knowledge base: NOT yet\. That is fine/);
    expect(text).toContain('Search: SQLite full-text index (ok)');
    expect(text).not.toMatch(/did not load|Still stuck/);
    expect(ok).toBe(true);
    expect(readdirSync(dir)).toEqual([]);
  });

  it('a base is fine, a folder that does not exist is not', async () => {
    const dir = await folder();
    const good = await checkReport(createContext(dir));
    expect(good.ok).toBe(true);
    expect(good.lines.join('\n')).toMatch(/Memigo knowledge base: yes\nSearch: SQLite full-text index \(ok\)/);
    const missing = await checkReport(createContext(path.join(dir, 'nope')));
    expect(missing.ok).toBe(false);
    expect(missing.lines.join('\n')).toContain('does not exist');
  });
});
