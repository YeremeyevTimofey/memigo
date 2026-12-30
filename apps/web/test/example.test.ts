import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { type ExampleSummary, renderExample } from '../src/landing/example';

const read = (): ExampleSummary => JSON.parse(readFileSync(path.resolve(import.meta.dirname, '../src/demo-data/summary.json'), 'utf8'));
const report = (s: ExampleSummary) => s.processes.find((p) => p.slug === s.learning.slug)!;

describe('the example on the landing page', () => {
  it('is drawn from the sample knowledge base', () => {
    const s = read();
    const html = renderExample(s);
    expect([...html.process.matchAll(/<li class="(\w+)">/g)].map((m) => m[1])).toEqual(report(s).steps);
    expect(html.process).toContain(`<b>${report(s).percent}%</b>`);
    expect(html.process).toContain('Example: Sarah, account manager. Every week, 40 min');
    expect(html.process).toContain('The last 3 runs needed no correction');
    expect(html.report).toContain('First draft, 14 August');
    expect(html.report).toContain('After four corrections');
    expect(html.report.match(/scope="row"/g)).toHaveLength(s.learning.corrections.length);
    for (const c of s.learning.corrections) expect(html.report.replaceAll('&#39;', "'").replaceAll('&amp;', '&')).toContain(`<s>${c.was}</s></td><td role="cell"><p>${c.should}</p>`);
    expect(html.folder).toContain('<em>4 corrections</em>');
  });

  it('stops the build when the sample no longer fits the words on the page', () => {
    const change = (edit: (s: ExampleSummary) => void) => () => {
      const s = read();
      edit(s);
      return renderExample(s);
    };
    expect(change((s) => report(s).steps.push('auto'))).toThrow(/has 6 steps/);
    expect(change((s) => (report(s).steps[0] = null))).toThrow(/does not say who does it/);
    expect(change((s) => s.learning.corrections.push({ date: '2026-10-02', run: 5, was: 'a', should: 'b' }))).toThrow(/5 corrections, example.ts names 4/);
    expect(change((s) => (s.learning.corrections[0]!.should = null))).toThrow(/no correction with a before and after for run 1/);
    expect(change((s) => (s.learning.corrections[3]!.run = 7))).toThrow(/corrected in its last run/);
    expect(change((s) => (s.learning.slug = 'gone'))).toThrow(/is missing/);
  });
});
