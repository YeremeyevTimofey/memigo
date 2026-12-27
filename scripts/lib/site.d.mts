export type AgentKey = 'claude-desktop' | 'claude-code' | 'codex' | 'cursor' | 'vscode' | 'gemini' | 'windsurf';
export const AGENT_NAMES: Record<AgentKey, string>;
export interface SiteConfig {
  name: string;
  siteUrl: string;
  github: { owner: string; repo: string; branch?: string };
  npmPackage: string;
  author: string;
  /** The agents we have seen work. Texts and the app name only these. */
  testedAgents: string[];
  analytics: { domain: string; origin: string; script: string };
  download: { path: string; asset: string };
}
export interface Site extends SiteConfig {
  githubUrl: string;
  /** The branch that file links point at (default: main). */
  branch: string;
  issuesUrl: string;
  securityUrl: string;
  releasesUrl: string;
  releaseDownloadUrl: string;
  downloadUrl: string;
  appUrl: string;
  installUrl: string;
  llmsInstallUrl: string;
  agentSetupMessage: string;
  npmUrl: string;
  host: string;
  /** The tested agents for a sentence: "Claude Desktop, Claude Code and Codex", and the same with "or". */
  agents: string;
  agentsOr: string;
  /** The same without Claude Desktop, which is installed another way. */
  otherAgents: string;
  otherAgentsOr: string;
  /** A file in the repository, optionally with a #heading: https://github.com/<owner>/<repo>/blob/<branch>/<path> */
  fileUrl(path: string): string;
  /** A folder in the repository. */
  dirUrl(path: string): string;
}
export function resolveSite(config: SiteConfig): Site;
