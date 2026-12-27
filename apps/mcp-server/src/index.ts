import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { checkReport } from './check';
import { parseCli, USAGE } from './cli';
import { createContext } from './context';
import { createMemigoServer, SERVER_VERSION } from './server';

// stdout carries the protocol. Anything meant for a human goes to stderr (--help, --version and --check excepted).
const cli = parseCli(process.argv.slice(2), process.env);

if (cli.kind === 'help') {
  process.stdout.write(`${USAGE}\n`);
  process.exit(0);
}
if (cli.kind === 'version') {
  process.stdout.write(`${SERVER_VERSION}\n`);
  process.exit(0);
}
if (cli.kind === 'error') {
  process.stderr.write(`${cli.message}\n\n${USAGE}\n`);
  process.exit(2);
}

const ctx = createContext(cli.folder);

if (cli.kind === 'check') {
  const { ok, lines } = await checkReport(ctx);
  process.stdout.write(`${lines.join('\n')}\n`);
  process.exit(ok ? 0 : 1);
}

if (ctx.problem) process.stderr.write(`[memigo] ${ctx.problem}\n`);

const server = createMemigoServer(ctx);
await server.connect(new StdioServerTransport());
process.stderr.write(`[memigo] ready${ctx.ready ? ` — ${ctx.ready.store.root}` : ''}\n`);
// Build the search index in the background so the first search is fast.
ctx.ready?.search.sync().catch((error: Error) => process.stderr.write(`[memigo] indexing failed: ${error.message}\n`));

const shutdown = () => {
  ctx.ready?.search.close();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
