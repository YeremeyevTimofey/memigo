import { isKnowledgeBase, needsMigration } from '@memigo/core';
import { REPO } from './cli';
import type { Ctx } from './context';
import { sqliteWorks } from './search/search-index';
import { SERVER_VERSION } from './server';

/** What `--check` prints: Node, the folder and search, in plain words. */
export async function checkReport(ctx: Ctx): Promise<{ ok: boolean; lines: string[] }> {
  const major = Number(process.versions.node.split('.')[0]);
  const lines = [`Memigo MCP server ${SERVER_VERSION}`, `Node ${process.versions.node} ${major >= 22 ? '(ok)' : '(too old: Node 22 or newer is needed)'}`];
  let ok = major >= 22;
  if (ctx.ready) {
    lines.push(`Folder ${ctx.ready.store.root} (found)`);
    const base = await isKnowledgeBase(ctx.ready.store);
    const older = await needsMigration(ctx.ready.store);
    lines.push(older ? 'Memigo knowledge base: yes, made by an older version. Your agent will ask you to update it when you first use it.' : base ? 'Memigo knowledge base: yes' : 'Memigo knowledge base: NOT yet. That is fine: your agent can set it up when you first ask (it will ask you), or open the Memigo app in Chrome or Edge and choose this same folder.');
    await ctx.ready.search.sync().catch(() => undefined);
    // The index is only opened in an up-to-date base. Elsewhere, see whether SQLite itself works.
    const fast = base ? ctx.ready.search.mode === 'fts5' : sqliteWorks();
    lines.push(`Search: ${fast ? 'SQLite full-text index (ok)' : 'basic keyword scan (the fast SQLite index could not start; everything else works)'}`);
  } else {
    lines.push(`Folder: ${ctx.problem}`);
    ok = false;
  }
  if (!ok && REPO) lines.push(`Still stuck? Tell us which agent and computer you use: ${REPO}/issues`);
  ctx.ready?.search.close();
  return { ok, lines };
}
