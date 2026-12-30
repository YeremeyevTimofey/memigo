import { esc } from './html.ts';

/** What the landing page takes from apps/web/src/demo-data/summary.json (written by `npm run demo:build` from the sample base). */
export interface ExampleSummary {
  persona: { name: string; role: string };
  processes: {
    slug: string;
    title: string;
    frequency: string;
    minutes: number;
    percent: number | null;
    steps: (string | null)[];
    runs: number;
    corrections: number;
    examples: number;
  }[];
  learning: { slug: string; runs: number; corrections: { date: string; run: number | null; was: string | null; should: string | null }[] };
  skills: unknown[];
}

/** The steps of the sample process in a few words each. Who does a step comes from the summary. */
const STEPS: Record<string, string[]> = {
  'weekly-client-report': [
    'Pull last week’s numbers, split by channel',
    'Check them against the HubSpot export',
    'Read my notes from the week',
    'Write the report in the usual shape',
    'Send it by noon as a short email',
  ],
};
/** The rule behind each correction, by the run it followed, in the order the lines stand in the report. */
const RULES: [run: number, rule: string][] = [
  [1, 'Numbers first'],
  [4, 'Name the channel'],
  [2, 'Say what happened'],
  [3, 'One ask, with a date'],
];
const WHO: Record<string, string> = { auto: 'Agent does it', partial: 'Agent helps', manual: 'You do it' };
const EVERY: Record<string, string> = { daily: 'Every day', weekly: 'Every week', monthly: 'Every month' };
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

const icon = (path: string, size = 18): string =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`;
const OPEN = '<path d="m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2" />';
const FOLDER = '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />';
const FILE = '<path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.7.7l3.6 3.6A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" />';

/**
 * The three pictures of the landing page, drawn from the sample knowledge base: a process going step by step, the
 * lines of a report before and after its corrections, and the folder it lives in. When the sample changes and the words here no
 * longer fit it, the build stops instead of showing something the product does not.
 */
export function renderExample(s: ExampleSummary): { process: string; report: string; folder: string } {
  const p = s.processes.find((x) => x.slug === s.learning.slug);
  if (!p || p.percent === null) throw new Error(`landing example: "${s.learning.slug}" is missing or has no share for an agent`);
  const texts = STEPS[p.slug];
  if (texts?.length !== p.steps.length) throw new Error(`landing example: "${p.slug}" has ${p.steps.length} steps, example.ts describes ${texts?.length ?? 0}`);
  const name = s.persona.name.split(' ')[0] ?? s.persona.name;

  const steps = p.steps.map((kind, i) => {
    const who = WHO[kind ?? ''];
    if (!who) throw new Error(`landing example: step ${i + 1} of "${p.slug}" does not say who does it`);
    return `<li class="${kind}"><span class="num" aria-hidden="true">${i + 1}</span><span>${esc(texts[i]!)}</span><small class="pill">${who}</small></li>`;
  });
  const calm = s.learning.runs - Math.max(0, ...s.learning.corrections.map((c) => c.run ?? 0));
  if (calm < 2) throw new Error(`landing example: "${p.slug}" was corrected in its last run`);
  const process = `<figure class="window panel">
          <figcaption><b>${esc(p.title)}</b><span>Example: ${esc(name)}, ${esc(s.persona.role.toLowerCase())}. ${EVERY[p.frequency] ?? 'When needed'}, ${p.minutes} min</span></figcaption>
          <ol>${steps.join('')}</ol>
          <p class="window-foot"><b>${p.percent}%</b> of it can be done by an agent. The last ${calm} runs needed no correction.</p>
        </figure>`;

  const lines = RULES.map(([run, rule]) => {
    const c = s.learning.corrections.find((x) => x.run === run);
    if (!c?.was || !c.should) throw new Error(`landing example: no correction with a before and after for run ${run} ("${rule}")`);
    return { rule, was: c.was, should: c.should, date: c.date };
  });
  if (lines.length !== s.learning.corrections.length) throw new Error(`landing example: ${s.learning.corrections.length} corrections, example.ts names ${lines.length}`);
  const first = lines.map((l) => l.date).sort()[0]!;
  const day = new Date(`${first}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  // A table folds into blocks on a phone, and a browser forgets that a folded table is a table: the roles keep it one.
  const cell = (html: string) => `<td role="cell">${html}</td>`;
  const report = `<table class="fixes" role="table" aria-labelledby="stage-h">
          <thead role="rowgroup"><tr role="row">${cell('')}<th role="columnheader" scope="col">First draft, ${esc(day)}</th><th role="columnheader" scope="col">After ${WORDS[lines.length] ?? lines.length} corrections</th></tr></thead>
          <tbody role="rowgroup">${lines
            .map((l) => `<tr role="row"><th role="rowheader" scope="row">${esc(l.rule)}</th>${cell(`<s>${esc(l.was)}</s>`)}${cell(`<p>${esc(l.should)}</p>`)}</tr>`)
            .join('')}</tbody>
        </table>`;

  const folder = `<div class="tree panel" role="img" aria-label="A folder of plain files: your profile, context, processes with their corrections and examples, and skills">
          <p>${icon(OPEN, 20)}Memigo</p>
          <ul>
            <li>${icon(FILE)}profile.md</li>
            <li>${icon(FOLDER)}context<em>people, clients, goals, terms</em></li>
            <li>${icon(OPEN)}processes
              <ul><li>${icon(OPEN)}${esc(p.slug)}
                <ul>
                  <li>${icon(FILE)}process.md</li>
                  <li class="hot">${icon(FILE)}corrections.md<em>${p.corrections} corrections</em></li>
                  <li>${icon(FOLDER)}examples<em>${p.examples} good reports</em></li>
                </ul></li></ul></li>
            <li>${icon(FOLDER)}skills<em>${s.skills.length} skills</em></li>
          </ul>
        </div>`;

  return { process, report, folder };
}
