// Fills the templates in docs/templates. Pure, so the tests can try it with another list of agents.
//   {{name}}                      a value
//   {{#cursor}}...{{/cursor}}     kept only when the agent "cursor" is in testedAgents (site.config.json)

/**
 * @param {string} text
 * @param {Record<string, string>} values
 * @param {string[]} testedAgents
 * @returns {{ text: string, missing: string[] }}
 */
export function fillTemplate(text, values, testedAgents) {
  const missing = [];
  const out = text
    .replace(/\{\{#([\w-]+)\}\}\n?([\s\S]*?)\{\{\/\1\}\}\n?/g, (_m, agent, inner) => (testedAgents.includes(agent) ? inner : ''))
    .replace(/\{\{(\w+)\}\}/g, (m, key) => {
      if (!(key in values)) missing.push(key);
      return values[key] ?? m;
    });
  return { text: out, missing };
}

/** The "Add to Cursor" button: GitHub drops cursor:// links from a README, so it goes through Cursor's https address. */
export function cursorInstallUrl(npmPackage) {
  // The folder is ~/Memigo (the server expands "~"); other folders and Windows are set up from the app's Connect screen.
  const server = JSON.stringify({ command: 'npx', args: ['-y', npmPackage, '--folder', '~/Memigo'] });
  return `https://cursor.com/install-mcp?name=memigo&config=${encodeURIComponent(Buffer.from(server).toString('base64'))}`;
}
