import { type PipelineStep, type ProcessInfo, type StepAuto } from '@memigo/core';
import { Lightbulb } from 'lucide-react';
import { CopyField } from './CopyField';
import { Badge } from './ui/badge';

export const LEVEL_LABEL: Record<StepAuto, string> = { manual: 'You do it', partial: 'Agent helps', auto: 'Agent does it' };
/** As in the editor: nobody has said yet who does the step. Drawn with a dashed outline. */
const UNSURE = 'Not sure';
const mark = (auto: StepAuto | undefined) => auto ?? 'unsure';
/** A long process keeps its row short: the first steps, and how many more there are. */
const MAX_MARKS = 13;

/** The steps of a process in a row of small marks: gold when the agent does it, a gold outline when it helps, a thin line when you do it. */
export function Track({ steps }: { steps: PipelineStep[] }) {
  if (steps.length === 0) return <span className="t-small">No steps yet</span>;
  const count = (a: StepAuto | undefined) => steps.filter((s) => s.auto === a).length;
  const unsure = count(undefined);
  const label = `${steps.length} step${steps.length === 1 ? '' : 's'}: ${count('manual')} by you, ${count('partial')} with the agent’s help, ${count('auto')} done by the agent${unsure > 0 ? `, ${unsure} not decided` : ''}`;
  const shown = steps.length > MAX_MARKS ? steps.slice(0, MAX_MARKS - 3) : steps;
  return (
    <span role="img" aria-label={label} className="track">
      {shown.map((s, i) => (
        <i key={i} className={mark(s.auto)} />
      ))}
      {shown.length < steps.length ? <span className="t-small leading-none">+{steps.length - shown.length}</span> : null}
    </span>
  );
}

/** What the marks mean, once per screen, under the list that uses them. */
export function Legend({ steps }: { steps: PipelineStep[] }) {
  const items: [string, string][] = [
    ['auto', LEVEL_LABEL.auto],
    ['partial', LEVEL_LABEL.partial],
    ['manual', LEVEL_LABEL.manual],
  ];
  if (steps.some((s) => !s.auto)) items.push(['unsure', UNSURE]);
  return (
    <ul className="legend t-small" aria-label="What the marks mean">
      {items.map(([kind, label]) => (
        <li key={kind}>
          <span className="track" aria-hidden>
            <i className={kind} />
          </span>
          {label}
        </li>
      ))}
    </ul>
  );
}

/** Where a skill would pay off for a whole process: why, and the words to ask the agent with. `main` when it leads the screen. */
export function SkillOffer({ proc, main }: { proc: ProcessInfo; main?: boolean }) {
  const offer = proc.suggestions.find((s) => s.scope === 'process');
  if (!offer) return null;
  const { title } = proc.fm;
  return (
    <section className="suggest" aria-label="A skill to make">
      <div>
        <h2 className="t-h2">{main ? `${title} could be a skill` : 'This could be a skill'}</h2>
        <p className="mt-1">{offer.text}</p>
      </div>
      <div className="ask">
        <p className="mb-2 text-[15px] font-medium">If you want it, tell your agent:</p>
        <CopyField main={main} className="panel" text={`Make a skill for my ${title.charAt(0).toLowerCase()}${title.slice(1)}`} />
      </div>
    </section>
  );
}

/** The steps of a process, one under the other, with who does each. Where a skill would help, the agent's reason sits right under the step. */
export function Pipeline({ proc }: { proc: ProcessInfo }) {
  const { steps } = proc;
  if (steps.length === 0) {
    return <p className="text-muted">No steps yet. Tell your agent how you do this, step by step, and it will draw them here.</p>;
  }
  return (
    <ol className="steps">
      {steps.map((s, i) => (
        <li key={`${i}-${s.title}`} className={mark(s.auto)}>
          <span className="num" aria-hidden>
            {i + 1}
          </span>
          <p className="title break-words font-medium">
            <span className="sr-only">Step {i + 1}: </span>
            {s.title}
          </p>
          <p className="who pill">{s.auto ? LEVEL_LABEL[s.auto] : UNSURE}</p>
          {s.skills.length > 0 ? (
            <div className="more flex flex-wrap gap-2">
              {s.skills.map((name) => (
                <Badge key={name} tone="agent">
                  Skill: {name}
                </Badge>
              ))}
            </div>
          ) : null}
          {s.idea && s.skills.length === 0 ? (
            <div className="more wash panel mt-2 text-[15px]">
              <p className="mb-1 flex items-center gap-2 font-semibold">
                <Lightbulb size={18} aria-hidden /> A skill would help here
              </p>
              <p>{s.idea}</p>
              <p className="mb-2 mt-3 font-medium">If you want it, tell your agent:</p>
              <CopyField text={`Make a skill for step ${i + 1} of “${proc.fm.title}”`} />
            </div>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
