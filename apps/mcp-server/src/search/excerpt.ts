const TOKEN = /[\p{L}\p{N}\p{M}]+/gu;
const WORDS_SHOWN = 16;
/** Enough places to pick a good one from; a long note can hold a common word a million times. */
const MAX_HITS = 2000;
/** Longer than any sixteen words. */
const REACH = 400;

/** A word the way the index stores it: small letters, no accents. */
const plain = (word: string): string => (/^[\x20-\x7e]*$/.test(word) ? word : word.normalize('NFD').replace(/\p{M}+/gu, '')).toLowerCase();

const count = (text: string): number => text.match(TOKEN)?.length ?? 0;

/**
 * The place in a text where most of the searched words stand together, about sixteen words long, with each of them in [brackets].
 *
 * SQLite has a function for this (`snippet`), but its time grows with the square of the number of matches: half a minute for a
 * 10 MB note, during which the server answers nothing. This one reads the text once.
 */
export function excerpt(body: string, terms: string[]): string {
  const wanted = [...new Set(terms.flatMap((t) => plain(t).match(TOKEN) ?? []))];
  let near: { start: number; end: number; no: number; term: number }[] = [];
  let best: typeof near = [];
  let bestScore = 0;
  let no = 0;
  let hits = 0;
  for (const m of body.matchAll(TOKEN)) {
    no++;
    const word = plain(m[0]);
    const term = wanted.findIndex((t) => word.startsWith(t));
    if (term < 0) continue;
    near = near.filter((h) => no - h.no < WORDS_SHOWN);
    near.push({ start: m.index, end: m.index + m[0].length, no, term });
    const score = new Set(near.map((h) => h.term)).size;
    if (score > bestScore) [best, bestScore] = [near, score];
    if (bestScore === wanted.length || ++hits >= MAX_HITS) break;
  }

  const from = best[0]?.start ?? 0;
  const to = best.at(-1)?.end ?? 0;
  let marked = '';
  let at = from;
  for (const h of best) {
    marked += `${body.slice(at, h.start)}[${body.slice(h.start, h.end)}]`;
    at = h.end;
  }
  // The rest of the sixteen words comes from both sides, more from the right when the text has just begun.
  const spare = Math.max(0, WORDS_SHOWN - count(body.slice(from, to)));
  const left = body.slice(Math.max(0, from - REACH), from);
  const starts = [...left.matchAll(TOKEN)].map((m) => m.index);
  const before = Math.min(starts.length, Math.floor(spare / 2));
  const head = before === starts.length && from <= REACH ? left : before ? left.slice(starts.at(-before)) : '';
  const right = body.slice(to, to + REACH);
  const ends = [...right.matchAll(TOKEN)].map((m) => m.index + m[0].length);
  const after = spare - before;
  const tail = after >= ends.length && to + REACH >= body.length ? right : after ? right.slice(0, ends[after - 1] ?? right.length) : '';
  const text = `${head}${marked}${tail}`;
  return `${from - head.length > 0 ? ' … ' : ''}${text}${to + tail.length < body.length ? ' … ' : ''}`.replace(/\s+/g, ' ').trim();
}
