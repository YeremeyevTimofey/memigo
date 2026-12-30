import {
  AUTOMATION_LABEL,
  FREQUENCY_LABEL,
  planDeleteCorrection,
  planDeleteExample,
  planUpdateSection,
  SECTION_HEADINGS,
  SECTION_KEYS,
  type ProcessInfo,
  type SectionKey,
  getSection,
} from '@memigo/core';
import { ArrowLeft, ClipboardCopy, Eye, FilePlus, ListOrdered, Pencil, SlidersHorizontal, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ChatCopyDialog } from '../components/ChatCopyDialog';
import { CopyField } from '../components/CopyField';
import { Pipeline, SkillOffer } from '../components/Pipeline';
import { AddExampleDialog, EditDetailsDialog } from '../components/ProcessDialogs';
import { StepsEditorDialog } from '../components/StepsEditorDialog';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Dialog, DialogBody, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Textarea } from '../components/ui/input';
import { useApp } from '../context';
import { runCommand } from '../lib/links';

const AUTOMATION_TONE = { ready: 'success', 'needs-access': 'warning', 'manual-only': 'neutral' } as const;
const longDate = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

const HINT: Record<SectionKey, string> = {
  what: 'Two or three sentences: what the work is and who it is for.',
  steps: 'One step per line, in order.',
  good: 'How you can tell it came out right.',
  constraints: 'What must never happen.',
  takes: 'What automating it needs: access, a human check, the risk of a mistake.',
};

/** One part of the description: its name on the left, the text beside it, and a way to change it. */
function SectionEditor({ proc, sectionKey }: { proc: ProcessInfo; sectionKey: SectionKey }) {
  const { store, today, propose } = useApp();
  const text = getSection(proc.doc, sectionKey);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(text);

  const save = async () => {
    const plan = await planUpdateSection(store, { slug: proc.slug, key: sectionKey, text: draft, today });
    setEditing(false);
    await propose(plan, { title: `Edit “${SECTION_HEADINGS[sectionKey]}”` });
  };

  return (
    <section className="part" aria-label={SECTION_HEADINGS[sectionKey]}>
      <h2 className="t-h3">{SECTION_HEADINGS[sectionKey]}</h2>
      {editing ? (
        <div className="part-form space-y-3">
          <Textarea value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={SECTION_HEADINGS[sectionKey]} className="min-h-40" />
          <p className="t-secondary">{HINT[sectionKey]}</p>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => void save()}>Review changes</Button>
            <Button variant="secondary" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <>
          <p className="part-text whitespace-pre-wrap break-words">{text || <span className="text-muted">Nothing here yet. {HINT[sectionKey]}</span>}</p>
          <Button
            variant="ghost"
            onClick={() => {
              setDraft(text);
              setEditing(true);
            }}
            aria-label={`Edit ${SECTION_HEADINGS[sectionKey]}`}
          >
            <Pencil size={18} aria-hidden /> Edit
          </Button>
        </>
      )}
    </section>
  );
}

/** Screen 3: one process: how to run it, its steps, what a good result looks like, examples and corrections, and the numbers beside them. */
export function ProcessScreen({ slug }: { slug: string }) {
  const { snap, store, today, go, propose } = useApp();
  const [adding, setAdding] = useState(false);
  const [details, setDetails] = useState(false);
  const [stepsOpen, setStepsOpen] = useState(false);
  const [chat, setChat] = useState(false);
  const [viewing, setViewing] = useState<{ name: string; text: string } | null>(null);
  const proc = snap?.processes.find((p) => p.slug === slug);

  const back = (
    <Button variant="ghost" onClick={() => go({ screen: 'profile' })} className="mb-3 -ml-2.5">
      <ArrowLeft size={18} aria-hidden /> Back to your profile
    </Button>
  );
  if (!proc) {
    return (
      <div>
        {back}
        <h1 className="t-h1 mb-3">That process isn’t here</h1>
        <p className="max-w-[44rem]">There is no process called “{slug}” in this folder. It may have been renamed or removed, or the folder hasn’t been refreshed.</p>
      </div>
    );
  }

  const extra = proc.doc.sections.filter((s) => !SECTION_KEYS.some((k) => SECTION_HEADINGS[k].toLowerCase() === s.heading.toLowerCase()));

  return (
    <div>
      {back}
      <div className="page-head">
        <div>
          <h1 className="t-h1 break-words">{proc.fm.title}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <p className="text-muted">
              {FREQUENCY_LABEL[proc.fm.frequency]}, {proc.fm.minutes_per_run} min
            </p>
            {proc.percent === null ? <Badge tone={AUTOMATION_TONE[proc.fm.automation]}>{AUTOMATION_LABEL[proc.fm.automation]}</Badge> : null}
            {proc.stable ? <Badge tone="success">Stable</Badge> : null}
          </div>
        </div>
        <div className="page-actions">
          <Button variant="secondary" onClick={() => setChat(true)}>
            <ClipboardCopy size={18} aria-hidden /> Copy for any chat
          </Button>
          <Button variant="secondary" onClick={() => setDetails(true)}>
            <SlidersHorizontal size={18} aria-hidden /> Edit numbers
          </Button>
        </div>
      </div>

      <div className="run wash panel">
        <div>
          <p className="font-semibold">To run it, tell your agent:</p>
          <p className="mt-0.5 text-[15px]">No agent connected? Use “Copy for any chat” to paste this process, your latest example and your corrections into ChatGPT, Gemini or claude.ai.</p>
        </div>
        <CopyField main text={runCommand(proc.fm.title)} />
      </div>

      <div className="columns">
        <aside className="beside" aria-label="Numbers and skills">
          <section className="block" aria-labelledby="numbers-h">
            <div className="block-head">
              <h2 id="numbers-h" className="t-h2">
                Numbers
              </h2>
            </div>
            {proc.percent !== null ? (
              <div className="mb-3">
                <p className="mb-2">
                  <b className="text-[1.75rem] font-semibold leading-none tracking-tight tabular-nums">{proc.percent}%</b> <span className="t-secondary">of it an agent can do</span>
                </p>
                <span className="bar" aria-hidden>
                  <i style={{ width: `${Math.max(0, Math.min(100, proc.percent))}%` }} />
                </span>
              </div>
            ) : null}
            <dl className="facts">
              {[
                ['Time per run', `${proc.fm.minutes_per_run} min`],
                ['Hours a year', proc.hours === null ? 'not estimated' : String(proc.hours)],
                ['Runs so far', String(proc.fm.runs)],
                ['Corrections', String(proc.fm.corrections)],
                ...(proc.lastCorrection ? [['Last correction', longDate(proc.lastCorrection)]] : []),
              ].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {proc.fm.frequency === 'ad-hoc' && proc.fm.runs_per_year === undefined ? (
              <p className="t-small mt-3">This one happens irregularly. Add how many times a year it happens (Edit numbers) to see hours a year.</p>
            ) : null}
          </section>
          {proc.linkedSkills.length > 0 ? (
            <section className="block" aria-labelledby="linked-h">
              <div className="block-head">
                <h2 id="linked-h" className="t-h2">
                  {proc.linkedSkills.length === 1 ? 'Skill' : 'Skills'} for this process
                </h2>
              </div>
              <ul className="mb-3">
                {proc.linkedSkills.map((name) => (
                  <li key={name} className="break-words py-0.5">
                    {name}
                  </li>
                ))}
              </ul>
              <Button variant="secondary" onClick={() => go({ screen: 'skills' })}>
                See in Skills
              </Button>
            </section>
          ) : null}
        </aside>

        <div className="stack">
          <section className="block" aria-labelledby="steps-h">
            <div className="block-head">
              <h2 id="steps-h" className="t-h2">
                Steps
              </h2>
              <Button variant="ghost" onClick={() => setStepsOpen(true)} className="-mr-2.5">
                <ListOrdered size={18} aria-hidden /> Edit steps
              </Button>
            </div>
            <Pipeline proc={proc} />
          </section>

          <SkillOffer proc={proc} />

          <div className="parts">
            {SECTION_KEYS.filter((k) => k !== 'steps').map((key) => (
              <SectionEditor key={`${proc.slug}-${key}-${proc.fm.updated}`} proc={proc} sectionKey={key} />
            ))}
            {extra.length > 0 ? (
              <details className="part-more">
                <summary>Other text saved in this file ({extra.length} section{extra.length === 1 ? '' : 's'})</summary>
                <div className="space-y-4 pb-4">
                  {extra.map((s) => (
                    <div key={s.heading}>
                      <h3 className="font-medium">{s.heading}</h3>
                      <p className="t-secondary whitespace-pre-wrap break-words">{s.body}</p>
                    </div>
                  ))}
                </div>
              </details>
            ) : null}
          </div>

          <section className="block" aria-labelledby="examples-h">
            <div className="block-head">
              <h2 id="examples-h" className="t-h2">
                Examples
              </h2>
              <Button variant="secondary" onClick={() => setAdding(true)}>
                <FilePlus size={18} aria-hidden /> Add example
              </Button>
            </div>
            {proc.examples.length === 0 ? (
              <p className="text-muted">No examples yet. Add one real finished result, and your agent will match its structure and tone.</p>
            ) : (
              <ul className="rows">
                {proc.examples.map((ex) => (
                  <li key={ex.path} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-2">
                    <div className="flex min-w-0 items-center gap-3">
                      <Badge tone={ex.kind === 'good' ? 'success' : 'danger'}>{ex.kind === 'good' ? 'Good' : 'Avoid'}</Badge>
                      <span className="min-w-0 break-words font-medium">{ex.name}</span>
                    </div>
                    <div className="-ml-2.5 flex sm:-mr-2.5 sm:ml-0">
                      <Button variant="ghost" aria-label={`View ${ex.name}`} onClick={async () => setViewing({ name: ex.name, text: await store.readFile(ex.path) })}>
                        <Eye size={18} aria-hidden /> View
                      </Button>
                      <Button
                        variant="ghost"
                        className="text-danger hover:bg-danger-soft"
                        aria-label={`Delete ${ex.name}`}
                        onClick={async () => propose(await planDeleteExample(store, slug, ex.name, today), { title: `Delete ${ex.name}`, applyLabel: 'Delete', description: 'The example moves to your history, so you can bring it back.' })}
                      >
                        <Trash2 size={18} aria-hidden /> Delete
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="block" aria-labelledby="corr-h">
            <div className="block-head">
              <h2 id="corr-h" className="t-h2">
                Corrections
              </h2>
            </div>
            <p className="t-secondary mb-3 max-w-[44rem]">When a result needs a change, tell your agent “Remember this correction”. It lands here and overrides everything else from then on.</p>
            {proc.corrections.length === 0 ? (
              <p className="text-muted">No corrections yet. After a run, tell your agent what to change and it will remember.</p>
            ) : (
              <ul className="rows">
                {proc.corrections.map((c, i) => (
                  <li key={`${c.date}-${i}`} className="py-3">
                    <div className="flex flex-wrap items-center justify-between gap-x-4">
                      <p className="t-small">
                        {longDate(c.date)}
                        {c.run !== null ? `, after run ${c.run}` : ''}
                      </p>
                      <Button
                        variant="ghost"
                        className="sm:-mr-2.5"
                        aria-label={`Remove the correction from ${longDate(c.date)}`}
                        onClick={async () => propose(await planDeleteCorrection(store, slug, i, today), { title: 'Delete a correction', applyLabel: 'Delete', description: 'Do this when a correction no longer applies. It moves to your history.' })}
                      >
                        <Trash2 size={18} aria-hidden /> Remove
                      </Button>
                    </div>
                    <p className="whitespace-pre-wrap break-words font-medium">{c.note}</p>
                    {c.was || c.should ? (
                      <dl className="mt-2 space-y-1.5 text-[15px]">
                        {c.was ? (
                          <div className="break-words text-muted">
                            <dt className="inline font-medium">Was: </dt>
                            <dd className="inline line-through decoration-coral">{c.was}</dd>
                          </div>
                        ) : null}
                        {c.should ? (
                          <div className="break-words">
                            <dt className="inline font-medium">Should be: </dt>
                            <dd className="inline rounded-sm bg-accent-soft box-decoration-clone px-1 py-0.5">{c.should}</dd>
                          </div>
                        ) : null}
                      </dl>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <AddExampleDialog proc={proc} open={adding} onOpenChange={setAdding} />
      <EditDetailsDialog proc={proc} open={details} onOpenChange={setDetails} />
      <StepsEditorDialog proc={proc} open={stepsOpen} onOpenChange={setStepsOpen} />
      <ChatCopyDialog target={chat ? { kind: 'process', slug } : null} onClose={() => setChat(false)} />
      <Dialog open={viewing !== null} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent wide>
          <DialogHeader>
            <DialogTitle>{viewing?.name}</DialogTitle>
          </DialogHeader>
          <DialogBody>
            <pre className="whitespace-pre-wrap break-words">{viewing?.text}</pre>
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  );
}
