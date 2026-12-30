import { CONTEXT_FILE, CONTEXT_LABEL, planUpsertContext, type ContextEntry, type ContextKind } from '@memigo/core';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp } from '../context';
import { Button } from './ui/button';
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Input, Textarea } from './ui/input';
import { Label } from './ui/label';
import { Notice } from './ui/notice';

export interface Group {
  id: string;
  title: string;
  hint: string;
  kinds: ContextKind[];
  /** What a new entry in this group is, so the person only types its name. */
  addKind: ContextKind;
}

export const GROUPS = {
  people: { id: 'people', title: 'People', hint: 'Colleagues, managers and the people you deal with. Your agent adds them when you mention them.', kinds: ['people'], addKind: 'people' },
  places: { id: 'places', title: 'Clients, projects and systems', hint: 'The names that come up in your work, and what to know about each.', kinds: ['entities'], addKind: 'entities' },
  aims: { id: 'aims', title: 'Goals and metrics', hint: 'What you are working towards and the numbers you are measured on.', kinds: ['goals', 'metrics'], addKind: 'goals' },
  terms: { id: 'terms', title: 'Terms', hint: 'Words and abbreviations an outsider would not know.', kinds: ['glossary'], addKind: 'glossary' },
} satisfies Record<string, Group>;

const kindLabel = (e: ContextEntry) => e.label || (e.kind === 'metrics' ? 'metric' : e.kind === 'goals' ? 'goal' : '');
/** Notes are often written in small letters; on a line of their own they read better with a capital. Names like “iPhone” stay as they are. */
const capital = (text: string) => text.replace(/^\p{Ll}(?!\p{Lu})/u, (c) => c.toUpperCase());
const initials = (name: string) => {
  const words = name.split(/\s+/).filter((w) => /^[\p{L}\p{N}]/u.test(w));
  return [words[0], words.length > 1 ? words[words.length - 1] : undefined].map((w) => (w ? [...w][0]! : '')).join('').toUpperCase();
};

/** One part of what surrounds the work: people, clients, goals or terms. Click an entry to change or remove it. */
export function EntryGroup({ group, entries, onOpen }: { group: Group; entries: ContextEntry[]; onOpen: (state: EntryState) => void }) {
  const items = entries.filter((e) => group.kinds.includes(e.kind));
  return (
    <section aria-labelledby={`map-${group.id}`} className="block">
      <div className="block-head tight">
        <h2 id={`map-${group.id}`} className="t-h2">
          {group.title} {items.length > 0 ? <span className="t-secondary font-normal tracking-normal">{items.length}</span> : null}
        </h2>
        <Button variant="ghost" onClick={() => onOpen({ entry: null, kind: group.addKind })} aria-label={`Add to ${group.title}`} title={`Add to ${group.title}`} className="-mr-2.5">
          <Plus size={20} aria-hidden />
        </Button>
      </div>
      {items.length === 0 ? (
        <p className="t-secondary">{group.hint}</p>
      ) : (
        <ul>
          {items.map((e) => (
            <li key={`${e.kind}-${e.name}`}>
              <button type="button" className="entry" onClick={() => onOpen({ entry: e, kind: e.kind })}>
                {e.kind === 'people' ? (
                  <span className="initials" aria-hidden>
                    {initials(e.name)}
                  </span>
                ) : null}
                <span className="min-w-0 flex-1">
                  <span className="block break-words font-medium leading-snug">{e.name}</span>{' '}
                  <span className="t-small mt-0.5 line-clamp-2 break-words">{[kindLabel(e), e.notes].filter(Boolean).map(capital).join('. ')}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export type EntryState = { entry: ContextEntry | null; kind: ContextKind };

/** Add, change or remove one entry. The change is shown as a diff before anything is saved, like every change. */
export function EntryDialog({ state, onClose }: { state: EntryState | null; onClose: () => void }) {
  const { store, propose } = useApp();
  const [form, setForm] = useState({ name: '', label: '', notes: '', aliases: '' });
  const [error, setError] = useState<string | null>(null);
  const kind = state?.kind ?? 'people';
  const isNew = state !== null && state.entry === null;

  useEffect(() => {
    if (!state) return;
    setError(null);
    const e = state.entry;
    setForm({ name: e?.name ?? '', label: e?.label ?? '', notes: e?.notes ?? '', aliases: e?.aliases.join(', ') ?? '' });
  }, [state]);

  const submit = async (remove: boolean) => {
    if (!state) return;
    if (!remove && !form.name.trim()) return setError('Give it a name.');
    try {
      const result = await planUpsertContext(
        store,
        {
          kind,
          name: form.name.trim(),
          label: kind === 'glossary' ? undefined : form.label.trim(),
          notes: form.notes.trim(),
          aliases: form.aliases.split(',').map((a) => a.trim()).filter(Boolean),
          remove,
        },
        remove ? 'Removed in the Memigo app' : 'Changed in the Memigo app',
      );
      if (result.action === 'unchanged' || result.action === 'missing') {
        setError(result.action === 'unchanged' ? 'Nothing changed.' : 'That entry is no longer there. Refresh and try again.');
        return;
      }
      onClose();
      await propose(result.plan, { title: remove ? `Remove “${form.name.trim()}”` : isNew ? `Add “${form.name.trim()}”` : `Change “${form.name.trim()}”`, applyLabel: remove ? 'Remove' : undefined });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'That could not be saved.');
    }
  };

  const copy = CONTEXT_LABEL[kind];
  return (
    <Dialog open={state !== null} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isNew ? `Add to ${copy.title.toLowerCase()}` : form.name || copy.title}</DialogTitle>
          <DialogDescription>{isNew ? copy.intro : `Saved in ${CONTEXT_FILE[kind]}. You will see exactly what changes before anything is saved.`}</DialogDescription>
        </DialogHeader>
        <DialogBody className="space-y-4">
          <div className="space-y-1">
            <Label htmlFor="e-name">Name</Label>
            <Input id="e-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} readOnly={!isNew} autoComplete="off" />
          </div>
          {kind !== 'glossary' ? (
            <div className="space-y-1">
              <Label htmlFor="e-label">What it is</Label>
              <Input id="e-label" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder={copy.default || undefined} autoComplete="off" />
            </div>
          ) : null}
          <div className="space-y-1">
            <Label htmlFor="e-notes">{kind === 'glossary' ? 'What it means' : 'What to keep in mind'}</Label>
            <Textarea id="e-notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="min-h-24" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="e-aliases">Other names (separated by commas)</Label>
            <Input id="e-aliases" value={form.aliases} onChange={(e) => setForm({ ...form, aliases: e.target.value })} autoComplete="off" />
          </div>
          {error ? (
            <Notice tone="danger" role="alert">
              {error}
            </Notice>
          ) : null}
        </DialogBody>
        <DialogFooter>
          {!isNew ? (
            <Button variant="danger" onClick={() => void submit(true)} className="mr-auto">
              Remove
            </Button>
          ) : null}
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={() => void submit(false)}>Review changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

