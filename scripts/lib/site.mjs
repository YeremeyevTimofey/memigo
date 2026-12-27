// Turns site.config.json into every address the product uses. Pure (no Node APIs), so the browser bundle can use it
// too. This is the only place that knows how a GitHub release URL, an npm command or a download path is formed.

/**
 * What each agent Memigo can write a configuration for is called. The pages, the README and the app name only the ones in
 * "testedAgents" (site.config.json): add an id there after you have seen that agent work, then run `npm run readme`.
 */
export const AGENT_NAMES = {
  'claude-desktop': 'Claude Desktop',
  'claude-code': 'Claude Code',
  codex: 'Codex',
  cursor: 'Cursor',
  vscode: 'VS Code (Copilot)',
  gemini: 'Gemini CLI',
  windsurf: 'Windsurf',
};

/** ["A", "B", "C"] → "A, B and C" */
const list = (names, last) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} ${last} ${names.at(-1)}`);

/** @param {import('./site.d.mts').SiteConfig} config */
export function resolveSite(config) {
  const siteUrl = config.siteUrl.replace(/\/$/, '');
  const githubUrl = `https://github.com/${config.github.owner}/${config.github.repo}`;
  const branch = config.github.branch ?? 'main';
  const inRepo = (path) => path.replace(/^\/+/, '');
  const unknown = config.testedAgents.filter((id) => !(id in AGENT_NAMES));
  if (unknown.length) throw new Error(`site.config.json: unknown agent in "testedAgents": ${unknown.join(', ')}. Known: ${Object.keys(AGENT_NAMES).join(', ')}`);
  const names = config.testedAgents.map((id) => AGENT_NAMES[id]);
  // Claude Desktop installs a file; the others are set up by a message, so texts often need them without it.
  const others = names.filter((name) => name !== AGENT_NAMES['claude-desktop']);
  return {
    ...config,
    siteUrl,
    githubUrl,
    branch,
    issuesUrl: `${githubUrl}/issues`,
    /** GitHub's private vulnerability report form (the "Security" tab of the repository). */
    securityUrl: `${githubUrl}/security/advisories/new`,
    fileUrl: (path) => `${githubUrl}/blob/${branch}/${inRepo(path)}`,
    dirUrl: (path) => `${githubUrl}/tree/${branch}/${inRepo(path)}`,
    releasesUrl: `${githubUrl}/releases`,
    /** GitHub serves the newest published release's file directly, as a download, with no GitHub page in between. */
    releaseDownloadUrl: `${githubUrl}/releases/latest/download/${config.download.asset}`,
    /** The address people click. On our own domain, it redirects to releaseDownloadUrl. */
    downloadUrl: `${siteUrl}${config.download.path}`,
    appUrl: `${siteUrl}/app`,
    installUrl: `${siteUrl}/install`,
    /** The instructions an AI agent follows to set Memigo up. The person only sends the agent this address. */
    llmsInstallUrl: `${siteUrl}/llms-install.md`,
    /** The one message a person sends their agent. It reads the instructions at that address and sets Memigo up, asking first. */
    agentSetupMessage: `Set up Memigo for me. Follow the instructions at ${siteUrl}/llms-install.md and ask me before you change anything.`,
    npmUrl: `https://www.npmjs.com/package/${config.npmPackage}`,
    host: new URL(siteUrl).host,
    agents: list(names, 'and'),
    agentsOr: list(names, 'or'),
    otherAgents: list(others, 'and'),
    otherAgentsOr: list(others, 'or'),
  };
}
