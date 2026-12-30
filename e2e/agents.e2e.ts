import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { parse as parseToml } from 'smol-toml';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Browser, BrowserContext, Page } from 'playwright';
import { launch, readFolder, REPO, serve, useFakeFolderPicker, writeFolder, type Site } from './harness';
import { buildBaseWithAgent } from './mcp-base';
import { agentsFor } from '../apps/web/src/app/lib/agents';

const { AGENT_NAMES } = (await import('../scripts/lib/site.mjs')) as typeof import('../scripts/lib/site.d.mts');
const { site: cfg } = (await import('../scripts/lib/site-node.mjs')) as { site: import('../scripts/lib/site.d.mts').Site };

let site: Site;
let browser: Browser;
beforeAll(async () => {
  site = await serve();
  browser = await launch.chromium();
});
afterAll(async () => {
  await browser?.close();
  await site?.close();
});

/** The agents on offer come from testedAgents in site.config.json. The tests of one agent run only when it is on the list. */
const offered = agentsFor(cfg.testedAgents);
const NAMES = offered.map((a) => a.name);
const tested = (id: string) => cfg.testedAgents.includes(id);

const summary = JSON.parse(readFileSync(path.join(REPO, 'apps/web/src/demo-data/summary.json'), 'utf8'));

async function freshApp(): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ viewport: { width: 1280, height: 1000 }, permissions: ['clipboard-read', 'clipboard-write'] });
  await useFakeFolderPicker(context);
  await context.route(/plausible\.io/, (r) => r.abort());
  const page = await context.newPage();
  await page.goto(`${site.origin}/app`, { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Choose folder' }).click();
  await page.getByRole('heading', { name: 'Connect your agent' }).waitFor();
  return { context, page };
}
const MANUAL = 'details:has(> summary:has-text("I would rather set it up myself"))';
/** The technical steps are folded away for every agent but Claude Desktop; the tests that need them open them. */
async function openManual(page: Page): Promise<void> {
  const d = page.locator(MANUAL);
  if ((await d.count()) && !(await d.evaluate((el) => (el as HTMLDetailsElement).open))) await d.locator('> summary').click();
}
async function pickAgent(page: Page, name: string): Promise<void> {
  await page.getByRole('radio', { name, exact: true }).click();
  if (name !== 'Claude Desktop') await openManual(page);
}
const setSystem = (page: Page, label: string) => page.getByLabel('System', { exact: true }).selectOption({ label });
/**
 * The app saves the typed path to IndexedDB in the background, so a reload straight after typing can beat the last write
 * and bring back the previous text. Ask for the saved text until it is the typed text, then reload. (`waitForFunction` does
 * not do this: when its function returns a promise, it takes the first answer, even a wrong one.)
 */
const waitForSavedPath = (page: Page, text: string) =>
  expect
    .poll(
      () =>
        page.evaluate(
          () =>
            new Promise<unknown>((resolve) => {
              const open = indexedDB.open('keyval-store');
              open.onerror = () => resolve(null);
              open.onsuccess = () => {
                const db = open.result;
                const done = (value: unknown) => {
                  db.close();
                  resolve(value);
                };
                if (!db.objectStoreNames.contains('keyval')) return done(null);
                const read = db.transaction('keyval').objectStore('keyval').get('memigo:folder-path');
                read.onsuccess = () => done(read.result);
                read.onerror = () => done(null);
              };
            }),
        ),
      { timeout: 10_000 },
    )
    .toBe(text);
const codeBlocks = (page: Page) => page.locator('pre[aria-label]').allInnerTexts();

describe('Connect your agent works for more than Claude (the new positioning)', () => {
  it('offers the tested agents and "Another agent", starting with Claude Desktop and its one-click download', { tags: ['critical'] }, async () => {
    const { context, page } = await freshApp();
    try {
      const names = await page.getByRole('radio').allInnerTexts();
      expect(names).toEqual(NAMES);
      expect(names[0]).toBe('Claude Desktop');
      expect(names.at(-1)).toBe('Another agent');
      expect(await page.getByRole('radio', { name: 'Claude Desktop' }).getAttribute('aria-checked')).toBe('true');
      expect(await page.getByRole('link', { name: 'Download memigo.mcpb' }).getAttribute('href')).toBe(cfg.download.path);
      expect(await page.getByText('Run my Memigo onboarding interview').first().isVisible()).toBe(true);
    } finally {
      await context.close();
    }
  });

  it('every agent but Claude Desktop starts with one message to send, and the technical steps stay folded away', async () => {
    const { context, page } = await freshApp();
    try {
      for (const name of NAMES.slice(1)) {
        await page.getByRole('radio', { name, exact: true }).click();
        await page.getByText(/set Memigo up for you/).first().waitFor();
        const copy = page.getByRole('button', { name: /^Copy message/ });
        expect(await copy.count(), name).toBe(1);
        // the path field and the commands are inside the folded block, not in the way
        const manual = page.locator(MANUAL);
        expect(await manual.evaluate((el) => (el as HTMLDetailsElement).open), name).toBe(false);
        expect(await page.getByLabel(/Full path of the folder/).isVisible(), name).toBe(false);
      }
      await page.getByRole('button', { name: /^Copy message/ }).click();
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(cfg.agentSetupMessage);
      expect(cfg.agentSetupMessage).toContain(cfg.llmsInstallUrl);
      // the message says what happens and that nothing is changed without a yes; Node is the agent's job
      expect(await page.getByText(/asks before it changes anything/).count()).toBe(1);
      expect(await page.getByText(/If it is missing, your agent offers to install it/).count()).toBe(1);
    } finally {
      await context.close();
    }
  });

  it.runIf(tested('cursor'))('Cursor: asks for the path, then gives a working install link and the config for that exact folder', async () => {
    const { context, page } = await freshApp();
    try {
      await pickAgent(page, 'Cursor');
      await page.getByText('Enter the folder path above').waitFor();
      await setSystem(page, 'Mac');
      await page.getByLabel(/Full path of the folder/).fill('"/Users/sarah/My Documents/Memigo"');
      const href = await page.getByRole('link', { name: 'Add Memigo to Cursor' }).getAttribute('href');
      const url = new URL(href!);
      expect(`${url.protocol}//${url.host}${url.pathname}`).toBe('cursor://anysphere.cursor-deeplink/mcp/install');
      const expected = { command: 'npx', args: ['-y', cfg.npmPackage, '--folder', '/Users/sarah/My Documents/Memigo'] };
      expect(JSON.parse(Buffer.from(url.searchParams.get('config')!, 'base64').toString())).toEqual(expected);
      const [file] = await codeBlocks(page);
      expect(JSON.parse(file!).mcpServers.memigo).toEqual(expected);
      expect(await page.getByText('~/.cursor/mcp.json').count()).toBeGreaterThan(0);
      expect(await page.getByText(/Cursor reads AGENTS\.md/).count()).toBe(1);
    } finally {
      await context.close();
    }
  });

  it('Codex: a command and a TOML file that a TOML parser reads back; Windows switches to cmd /c', async () => {
    const { context, page } = await freshApp();
    try {
      await pickAgent(page, 'Codex');
      await setSystem(page, 'Mac');
      await page.getByLabel(/Full path of the folder/).fill("/Users/sarah/Sarah's Memigo");
      const [command, toml] = await codeBlocks(page);
      expect(command).toBe(`codex mcp add memigo -- npx -y ${cfg.npmPackage} --folder '/Users/sarah/Sarah'\\''s Memigo'`);
      expect((parseToml(toml!) as { mcp_servers: { memigo: unknown } }).mcp_servers.memigo).toEqual({ command: 'npx', args: ['-y', cfg.npmPackage, '--folder', "/Users/sarah/Sarah's Memigo"], startup_timeout_sec: 60 });
      await setSystem(page, 'Windows');
      await page.getByLabel(/Full path of the folder/).fill('C:\\Users\\Sarah\\Documents\\Memigo');
      const [winCommand, winToml] = await codeBlocks(page);
      expect(winCommand).toBe(`codex mcp add memigo -- cmd /c npx -y ${cfg.npmPackage} --folder "C:\\Users\\Sarah\\Documents\\Memigo"`);
      expect(await page.getByText('Run this in PowerShell or Command Prompt').count()).toBe(1);
      expect((parseToml(winToml!) as { mcp_servers: { memigo: { command: string; args: string[] } } }).mcp_servers.memigo).toMatchObject({ command: 'cmd', args: ['/c', 'npx', '-y', cfg.npmPackage, '--folder', 'C:\\Users\\Sarah\\Documents\\Memigo'] });
    } finally {
      await context.close();
    }
  });

  it('every other agent gets a valid config, and "Another agent" says that we have not tried it', async () => {
    const { context, page } = await freshApp();
    try {
      await pickAgent(page, 'Claude Code');
      await setSystem(page, 'Windows');
      await page.getByLabel(/Full path of the folder/).fill('C:\\Users\\Sarah\\My Memigo');
      expect((await codeBlocks(page))[0]).toBe(`claude mcp add --transport stdio --scope user memigo "--" cmd /c npx -y ${cfg.npmPackage} --folder "C:\\Users\\Sarah\\My Memigo"`);
      await setSystem(page, 'Linux');
      await page.getByLabel(/Full path of the folder/).fill('/home/sarah/Memigo');
      expect((await codeBlocks(page))[0]).toBe(`claude mcp add --transport stdio --scope user memigo -- npx -y ${cfg.npmPackage} --folder /home/sarah/Memigo`);
      if (tested('vscode')) {
        await pickAgent(page, 'VS Code (Copilot)');
        const link = new URL((await page.getByRole('link', { name: 'Add Memigo to VS Code' }).getAttribute('href'))!.replace('vscode:mcp/install?', 'http://x/?q='));
        expect(JSON.parse(link.searchParams.get('q')!)).toEqual({ name: 'memigo', type: 'stdio', command: 'npx', args: ['-y', cfg.npmPackage, '--folder', '/home/sarah/Memigo'] });
        const vsBlocks = await codeBlocks(page);
        expect(JSON.parse(vsBlocks.at(-1)!).servers.memigo.type).toBe('stdio');
      }
      if (tested('gemini')) {
        await pickAgent(page, 'Gemini CLI');
        expect(JSON.parse((await codeBlocks(page))[0]!).mcpServers.memigo).toMatchObject({ command: 'npx', timeout: 60000 });
        expect(await page.getByText(/GEMINI\.md/).count()).toBeGreaterThan(0);
      }
      if (tested('windsurf')) {
        await pickAgent(page, 'Windsurf');
        expect(JSON.parse((await codeBlocks(page))[0]!).mcpServers.memigo.args).toContain('/home/sarah/Memigo');
      }
      await page.getByRole('radio', { name: 'Codex', exact: true }).click();
      expect(await page.getByText(/We have tried Memigo with/).count()).toBe(0);
      await pickAgent(page, 'Another agent');
      expect(await page.getByText(`We have tried Memigo with ${cfg.agents} only.`).count()).toBe(1);
      expect(JSON.parse((await codeBlocks(page))[0]!).mcpServers.memigo.command).toBe('npx');
      // a chat in a browser cannot be connected; the screen says so and points to the read-only copy
      expect(await page.getByText(/cannot run a local server, so it cannot save to Memigo/).count()).toBe(1);
      expect(await page.getByText(/Copy for any chat/).count()).toBe(1);
    } finally {
      await context.close();
    }
  });

  it('warns about a path that does not fit, and remembers the path after a reload', async () => {
    const { context, page } = await freshApp();
    try {
      await pickAgent(page, 'Codex');
      await setSystem(page, 'Mac');
      const input = page.getByLabel(/Full path of the folder/);
      await input.fill('Memigo');
      await page.getByRole('alert').filter({ hasText: 'full path' }).waitFor();
      await input.fill('/Users/sarah/Notes');
      await page.getByRole('alert').filter({ hasText: 'ends in “Notes”' }).waitFor();
      await input.fill('C:\\Users\\Sarah\\Memigo');
      await page.getByRole('alert').filter({ hasText: 'Windows-style' }).waitFor();
      await input.fill('/Users/sarah/Memigo');
      expect(await page.getByRole('alert').count()).toBe(0);
      await waitForSavedPath(page, '/Users/sarah/Memigo');
      await page.reload({ waitUntil: 'networkidle' });
      await page.getByRole('button', { name: /Continue with Memigo/ }).click();
      await page.getByRole('heading', { name: 'Connect your agent' }).waitFor();
      await pickAgent(page, 'Claude Code');
      expect(await page.getByLabel(/Full path of the folder/).inputValue()).toBe('/Users/sarah/Memigo');
    } finally {
      await context.close();
    }
  });

  it('copy buttons put the exact text on the clipboard', async () => {
    const { context, page } = await freshApp();
    try {
      await pickAgent(page, 'Claude Code');
      await setSystem(page, 'Mac');
      await page.getByLabel(/Full path of the folder/).fill('/Users/sarah/Memigo');
      await page.getByRole('button', { name: /Copy: Run this in your terminal/ }).click();
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(`claude mcp add --transport stdio --scope user memigo -- npx -y ${cfg.npmPackage} --folder /Users/sarah/Memigo`);
    } finally {
      await context.close();
    }
  });

  it('is accessible for every agent', async () => {
    const { context, page } = await freshApp();
    try {
      for (const name of NAMES) {
        await pickAgent(page, name);
        const input = page.getByLabel(/Full path of the folder/);
        if (await input.count()) {
          await page.getByLabel('System', { exact: true }).selectOption({ label: 'Mac' });
          await input.fill('/Users/sarah/Memigo');
        }
        await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished)));
        const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`), name).toEqual([]);
        // the guide must not send anyone to a button that no longer exists, and must say which Gemini works
        const text = await page.locator('main').innerText();
        expect(text, name).not.toContain('Sync to agents');
        expect(text, name).not.toMatch(/Gemini(?! CLI)(?!.*app)/);
      }
    } finally {
      await context.close();
    }
  });

  it('an agent can be connected later from the profile', async () => {
    const { context, page } = await freshApp();
    try {
      await writeFolder(page, await buildBaseWithAgent());
      await page.getByRole('button', { name: 'Refresh from the folder' }).click();
      await page.getByRole('button', { name: 'Connect an agent' }).click();
      await page.getByRole('dialog', { name: 'Connect an agent' }).waitFor();
      await page.getByRole('dialog').getByRole('radio', { name: 'Codex' }).click();
      expect(await page.getByRole('dialog').getByText('Enter the folder path above').count()).toBe(1);
    } finally {
      await context.close();
    }
  });
});

describe('the download link goes straight to the file, not to a GitHub page', () => {
  it('our address answers with a redirect to the newest release file, and _redirects says the same', { tags: ['critical'] }, async () => {
    const res = await fetch(`${site.origin}${cfg.download.path}`, { redirect: 'manual' });
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe(cfg.releaseDownloadUrl);
    expect(cfg.releaseDownloadUrl).toMatch(/^https:\/\/github\.com\/[^/]+\/[^/]+\/releases\/latest\/download\/memigo\.mcpb$/);
    expect(readFileSync(path.join(REPO, 'apps/web/dist/_redirects'), 'utf8').trim()).toBe(`${cfg.download.path} ${cfg.releaseDownloadUrl} 302`);
    const headers = readFileSync(path.join(REPO, 'apps/web/dist/_headers'), 'utf8');
    expect(headers).toContain(cfg.analytics.origin);
    expect(headers).not.toContain('{{');
  });

  for (const [where, open] of [
    ['the install page', async (page: Page) => { await page.goto(`${site.origin}/install`, { waitUntil: 'networkidle' }); }],
    ['the app', async (page: Page) => { await page.goto(`${site.origin}/app`, { waitUntil: 'networkidle' }); await page.getByRole('button', { name: 'Choose folder' }).click(); await page.getByRole('link', { name: 'Download memigo.mcpb' }).waitFor(); }],
  ] as const) {
    it(`one click on ${where} starts the download and leaves the page where it is`, async () => {
      // A stand-in for GitHub: "latest/download" redirects once more to the stored file, which is served as an attachment.
      const store = createServer((req, res) => {
        if (req.url === '/latest/download/memigo.mcpb') {
          res.writeHead(302, { location: '/stored/memigo.mcpb' }).end();
        } else if (req.url === '/stored/memigo.mcpb') {
          res.writeHead(200, { 'content-type': 'application/octet-stream', 'content-disposition': 'attachment; filename=memigo.mcpb' }).end(Buffer.from('PK\u0003\u0004 fake bundle'));
        } else res.writeHead(404).end();
      });
      await new Promise<void>((resolve) => store.listen(0, '127.0.0.1', resolve));
      const port = (store.address() as { port: number }).port;
      const context = await browser.newContext({ acceptDownloads: true });
      try {
        await useFakeFolderPicker(context);
        await context.route(/plausible\.io/, (r) => r.abort());
        // Our own address, exactly as the site answers it, but pointing the last hop at the stand-in.
        await context.route(`${site.origin}${cfg.download.path}`, (route) => route.fulfill({ status: 302, headers: { location: `http://127.0.0.1:${port}/latest/download/memigo.mcpb` } }));
        const page = await context.newPage();
        await open(page);
        const before = page.url();
        const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'Download memigo.mcpb' }).click()]);
        expect(download.suggestedFilename()).toBe('memigo.mcpb');
        expect(page.url()).toBe(before);
        expect(await page.getByRole('link', { name: 'Download memigo.mcpb' }).isVisible()).toBe(true);
      } finally {
        await context.close();
        store.close();
      }
    });
  }
});

describe('the example on the landing page', () => {
  it('shows the weekly report of the sample base: who does each step, what the corrections changed, and the folder', async () => {
    const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' }); // the finished picture, without waiting for a scene
    await context.route(/plausible\.io/, (r) => r.abort());
    const page = await context.newPage();
    await page.goto(`${site.origin}/`, { waitUntil: 'networkidle' });
    const report = summary.processes.find((p: { slug: string }) => p.slug === summary.learning.slug);
    // the process: one row per step with the words for who does it, and it says that Sarah is an example
    const card = page.locator('figure.window');
    expect(await card.locator('figcaption').innerText()).toMatch(/^Weekly client report\s+Example: Sarah, account manager/);
    const who: Record<string, string> = { auto: 'Agent does it', partial: 'Agent helps', manual: 'You do it' };
    expect(await card.locator('li small').allInnerTexts()).toEqual(report.steps.map((s: string) => who[s]));
    expect(await card.innerText()).toContain(`${report.percent}% of it can be done by an agent`);
    // the pill says the same by its look: the three kinds of step have three different grounds
    const grounds = await card.locator('.pill').evaluateAll((pills) => pills.map((p) => getComputedStyle(p).backgroundColor));
    const byKind = new Map(report.steps.map((s: string, i: number) => [s, grounds[i]]));
    expect(grounds).toEqual(report.steps.map((s: string) => byKind.get(s)));
    expect(new Set(byKind.values()).size).toBe(byKind.size);
    // the report before and after: one row for every correction of the sample base, and still a table for a screen reader
    const fixes = page.getByRole('table', { name: 'Correct it once' });
    for (const c of summary.learning.corrections) {
      const row = fixes.getByRole('row').filter({ hasText: c.should });
      expect(await row.getByRole('cell').first().innerText()).toBe(c.was);
      expect(await row.getByRole('rowheader').count()).toBe(1);
    }
    expect(await fixes.getByRole('rowheader').count()).toBe(summary.learning.corrections.length);
    // the folder: the same counts
    const folder = await page.locator('.tree').innerText();
    for (const words of [`${report.corrections} corrections`, `${report.examples} good reports`, `${summary.skills.length} skills`]) expect(folder).toContain(words);
    // both buttons to the example open it
    expect(await page.getByRole('link', { name: 'See a filled example' }).evaluateAll((as) => as.map((a) => a.getAttribute('href')))).toEqual(['/app?demo=1', '/app?demo=1']);
    await page.getByRole('link', { name: 'See a filled example' }).last().click();
    await page.getByRole('heading', { name: 'How you work' }).waitFor();
    await context.close();
  });
});

describe('the install page covers every tested agent', () => {
  it('Claude Desktop in three steps, and a section with the exact command for each other agent', async () => {
    const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
    await context.route(/plausible\.io/, (r) => r.abort());
    const page = await context.newPage();
    await page.goto(`${site.origin}/install`, { waitUntil: 'networkidle' });
    expect(await page.getByRole('heading', { level: 1 }).innerText()).toBe('Connect Memigo to your AI agent');
    const steps = await page.locator('#claude-desktop ol > li').all();
    expect(steps).toHaveLength(3);
    for (const step of steps) expect(await step.locator('img').count()).toBe(1);
    expect(await page.locator('#claude-desktop a#download').getAttribute('href')).toBe(cfg.download.path);
    // the message for the agent comes first and is the same one the app offers
    const message = page.locator('pre[aria-label="Message for your agent"]');
    expect((await message.innerText()).trim()).toBe(cfg.agentSetupMessage);
    expect(await page.locator('#other-agents a[href="' + cfg.llmsInstallUrl + '"]').count()).toBeGreaterThan(0);
    // the commands for each agent are folded under "I would rather set it up myself"
    const manual = page.locator('#other-agents > details').first();
    expect(await manual.evaluate((el) => (el as HTMLDetailsElement).open)).toBe(false);
    await manual.locator('> summary').click();
    const agents = await page.locator('#other-agents details[id]').all();
    expect(agents).toHaveLength(offered.length - 1);
    for (const { id } of offered.slice(1)) {
      const d = page.locator(`#${id}`);
      expect(await d.locator('pre').count(), id).toBeGreaterThan(0);
      expect(await d.textContent(), id).toContain(cfg.npmPackage);
    }
    // every JSON block on the page is valid JSON, the TOML parses
    for (const text of await page.locator('#other-agents pre').allInnerTexts()) {
      if (text.trim().startsWith('{')) expect(() => JSON.parse(text), text).not.toThrow();
      if (text.includes('[mcp_servers.')) expect(() => parseToml(text)).not.toThrow();
    }
    // the copy button (added by the page's script) copies the block
    await page.locator('#codex summary').click();
    const button = page.locator('#codex').getByRole('button', { name: /Copy:/ }).first();
    await button.click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('codex mcp add memigo -- npx -y');
    await context.close();
  });

  it('the landing page no longer says Claude is the only way', async () => {
    const context = await browser.newContext();
    await context.route(/plausible\.io/, (r) => r.abort());
    const page = await context.newPage();
    await page.goto(`${site.origin}/`, { waitUntil: 'networkidle' });
    const text = await page.locator('body').innerText();
    expect(text).toContain(`Works with ${cfg.agents}`);
    expect(text).not.toMatch(/Claude Desktop to connect your agent/);
    expect(text).toContain('Made for the agent you already use');
    for (const { id, name } of agentsFor(Object.keys(AGENT_NAMES)).filter((a) => a.id !== 'other')) expect(text.includes(name), name).toBe(tested(id));
    await context.close();
  });
});

describe('agents other than Claude read the folder', () => {
  it('a base an agent made already has both skill folders and the instructions for every agent, and the app has no sync or health screens to look after them', async () => {
    const { context, page } = await freshApp();
    try {
      await writeFolder(page, await buildBaseWithAgent());
      await page.getByRole('button', { name: 'Refresh from the folder' }).click();
      const nav = page.getByRole('navigation', { name: 'Main' });
      expect(await nav.getByRole('button').allInnerTexts()).toEqual(['Profile', 'Skills']);
      await nav.getByRole('button', { name: 'Skills' }).click();
      await page.getByRole('heading', { name: 'Your skills' }).waitFor();
      for (const gone of ['Sync to agents', 'View audit log']) expect(await page.getByRole('button', { name: gone }).count(), gone).toBe(0);
      const files = await readFolder(page);
      // the agent copies follow every change the server makes, so nobody has to press a button
      for (const root of ['.claude/skills', '.agents/skills']) expect(files[`${root}/memigo-number-puller/SKILL.md`], root).toContain('name: memigo-number-puller');
      expect(files['GEMINI.md']).toBe('@AGENTS.md\n');
      expect(files['AGENTS.md']).toContain('## If the memigo_* tools are not available');
    } finally {
      await context.close();
    }
  });
});

describe('the instructions an agent follows to set Memigo up', () => {
  it('are served by the site as plain text, whole, with the real addresses, and are the same text as on GitHub', { tags: ['critical'] }, async () => {
    const res = await fetch(cfg.llmsInstallUrl.replace(cfg.siteUrl, site.origin));
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toMatch(/^text\/(plain|markdown)/);
    const text = await res.text();
    expect(text).toBe(readFileSync(path.join(REPO, 'llms-install.md'), 'utf8'));
    expect(text).not.toContain('{{');
    for (const part of [cfg.npmPackage, '.memigo/state.json', cfg.installUrl, cfg.githubUrl, 'node --version']) expect(text, part).toContain(part);
    // the file that goes to the host says plain text for every agent that fetches it
    expect(readFileSync(path.join(REPO, 'apps/web/dist/_headers'), 'utf8')).toMatch(/\/llms-install\.md\n  Content-Type: text\/plain; charset=utf-8/);
  });

  it('are linked from the install page, so a person (or an agent) can read them', async () => {
    const context = await browser.newContext();
    await context.route(/plausible\.io/, (r) => r.abort());
    const page = await context.newPage();
    await page.goto(`${site.origin}/install`, { waitUntil: 'networkidle' });
    expect(await page.locator(`#other-agents a[href="${cfg.llmsInstallUrl}"]`).first().innerText()).toBe('these instructions');
    await context.close();
  });
});
