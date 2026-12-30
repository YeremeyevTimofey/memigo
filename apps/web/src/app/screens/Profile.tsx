import { DEFAULT_INTERVIEW, FILE, FREQUENCY_LABEL, parseInterview, planUpdateInterviewScript, type ProcessInfo } from '@memigo/core';
import { ChevronRight, Pencil, PlugZap, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ConnectAgent } from '../components/ConnectAgent';
import { CopyField } from '../components/CopyField';
import { Legend, SkillOffer, Track } from '../components/Pipeline';
import { ProfileEditDialog } from '../components/ProfileEditDialog';
import { EntryDialog, EntryGroup, GROUPS, type EntryState } from '../components/ProfileMap';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Notice } from '../components/ui/notice';
import { useApp } from '../context';
import { INTERVIEW_COMMAND } from '../lib/links';
import { routeUrl } from '../nav';

/** One process as a line: its name, its steps as marks, how much of it an agent can do, and what it costs a year. */
export function ProcessRow({ p }: { p: ProcessInfo }) {
  const { go } = useApp();
  const route = { screen: 'process', process: p.slug } as const;
  return (
    <a
      href={routeUrl(route)}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        go(route);
      }}
      className="process"
    >
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="min-w-0 break-words font-medium leading-snug">{p.fm.title}</span>
          {p.suggestions.some((s) => s.scope === 'process') ? <Badge tone="agent">Skill idea</Badge> : null}
          {p.stable ? <Badge tone="success">Stable</Badge> : null}
        </span>
        <span className="t-small mt-0.5 block">
          {FREQUENCY_LABEL[p.fm.frequency]}, {p.fm.minutes_per_run} min
        </span>
      </span>
      <Track steps={p.steps} />
      {p.percent === null ? (
        <span aria-hidden />
      ) : (
        <span className="number">
          <b>{p.percent}%</b> <span className="t-small">by an agent</span>
        </span>
      )}
      <span className="number hours">
        {p.hours === null ? (
          <b>
            <span aria-hidden>–</span>
            <span className="sr-only">Not estimated</span>
          </b>
        ) : (
          <b>{p.hours} h</b>
        )}{' '}
        <span className="t-small">a year</span>
      </span>
      <ChevronRight size={18} aria-hidden className="go" />
    </a>
  );
}

/** Screen 2: how the person works as a list of processes, and beside it the people, clients, goals and terms around that work. */
export function ProfileScreen() {
  const { snap, store, propose } = useApp();
  const [editing, setEditing] = useState(false);
  const [redo, setRedo] = useState(false);
  const [scriptNote, setScriptNote] = useState<string | null>(null);
  const [outdated, setOutdated] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);
  const [entry, setEntry] = useState<EntryState | null>(null);

  // The questions come from a script saved in the folder. It is only worth offering the newest one when the folder's script is older.
  useEffect(() => {
    // Forget the last answer: it is only true for the script that was read then, and the script may have been updated since.
    setOutdated(false);
    if (!redo) return;
    let alive = true;
    void store
      .readFile(FILE.interview)
      .then((text) => parseInterview(text).version < DEFAULT_INTERVIEW.version)
      .catch(() => true)
      .then((old) => alive && setOutdated(old));
    return () => {
      alive = false;
    };
  }, [redo, store]);
  if (!snap) return null;
  const { profile, processes, context } = snap;
  const interviewDone = snap.state?.interview.status === 'complete' && processes.length > 0;
  const hours = Math.round(processes.reduce((sum, p) => sum + (p.hours ?? 0), 0));
  const idea = processes.find((p) => p.suggestions.some((s) => s.scope === 'process'));
  const filled = profile && !profile.empty;
  const empty = processes.length === 0;

  // The script lives in the folder; this replaces it with the version that ships with the app.
  const updateScript = async () => {
    const plan = await planUpdateInterviewScript(store);
    if (plan.changes.length === 0) {
      setScriptNote('Your interview script is already the latest version.');
      return;
    }
    setScriptNote(null);
    setRedo(false);
    await propose(plan, { title: 'Update the interview script', description: 'This replaces the questions your agent asks with the latest version. The old script is kept in your history.' });
  };

  return (
    <div>
      <div className="page-head">
        <div>
          <h1 className="t-h1 break-words">{(filled && profile.fm.name) || 'Your profile'}</h1>
          {filled ? (
            <>
              <p className="mt-1.5 text-muted">
                {[profile.fm.role, profile.fm.company].filter(Boolean).join(' at ') || 'Role not set'}
                {profile.fm.industry ? `, ${profile.fm.industry}` : null}
              </p>
              {profile.fm.tools.length > 0 ? <p className="text-muted">Works in {profile.fm.tools.join(', ')}</p> : null}
            </>
          ) : (
            <p className="mt-1.5 max-w-[44rem] text-muted">Your profile is empty. Connect your agent and run the interview: it fills in your role, your people and your processes for you.</p>
          )}
        </div>
        <div className="page-actions">
          <Button variant="secondary" onClick={() => setEditing(true)}>
            <Pencil size={18} aria-hidden /> {filled ? 'Edit' : 'Fill in by hand'}
          </Button>
          {filled ? (
            <Button variant="secondary" onClick={() => setRedo(true)}>
              <RotateCcw size={18} aria-hidden /> Redo interview
            </Button>
          ) : null}
          {store.mode === 'fs' ? (
            <Button variant="secondary" onClick={() => setConnectOpen(true)}>
              <PlugZap size={18} aria-hidden /> Connect an agent
            </Button>
          ) : null}
        </div>
      </div>

      {snap.invalidProcesses.length > 0 ? (
        <Notice tone="warning" role="alert" className="mb-6">
          {snap.invalidProcesses.length} process file{snap.invalidProcesses.length === 1 ? ' cannot' : 's cannot'} be read and {snap.invalidProcesses.length === 1 ? 'is' : 'are'} left out: {snap.invalidProcesses[0]?.error}
        </Notice>
      ) : null}

      <div className="columns">
        <div className="stack">
          {!interviewDone && snap.state !== null && empty ? <ConnectAgent /> : null}
          {idea ? <SkillOffer proc={idea} main /> : null}

          <section aria-labelledby="processes-h" className="block">
            <div className="block-head">
              <h2 id="processes-h" className="t-h2">
                How you work
              </h2>
              {empty ? null : (
                <p className="t-secondary">
                  {processes.length} {processes.length === 1 ? 'process' : 'processes'}, about {hours} hours a year
                </p>
              )}
            </div>
            {empty ? (
              <p className="text-muted">No processes yet. Run the interview with your agent, or just work with it: when something regular comes up, it saves the steps here.</p>
            ) : (
              <>
                <ul className="rows">
                  {processes.map((p) => (
                    <li key={p.slug}>
                      <ProcessRow p={p} />
                    </li>
                  ))}
                </ul>
                <Legend steps={processes.flatMap((p) => p.steps)} />
              </>
            )}
          </section>

          {!empty && !interviewDone ? (
            <div>
              <p className="mb-6 text-muted">The interview isn’t marked complete yet. You can finish it with your agent any time.</p>
              <ConnectAgent />
            </div>
          ) : null}
        </div>

        <aside className="beside" aria-label="Who and what you work with">
          <EntryGroup group={GROUPS.people} entries={context.entries} onOpen={setEntry} />
          <EntryGroup group={GROUPS.places} entries={context.entries} onOpen={setEntry} />
        </aside>

        <div className="pair">
          <EntryGroup group={GROUPS.aims} entries={context.entries} onOpen={setEntry} />
          <EntryGroup group={GROUPS.terms} entries={context.entries} onOpen={setEntry} />
        </div>
      </div>

      <EntryDialog state={entry} onClose={() => setEntry(null)} />
      <ProfileEditDialog profile={profile} open={editing} onOpenChange={setEditing} />
      <Dialog open={connectOpen} onOpenChange={setConnectOpen}>
        <DialogContent wide>
          <DialogHeader>
            <DialogTitle>Connect an agent</DialogTitle>
            <DialogDescription>You can connect more than one. Each reads the same folder.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <ConnectAgent inDialog />
          </DialogBody>
        </DialogContent>
      </Dialog>
      <Dialog open={redo} onOpenChange={(o) => { setRedo(o); if (!o) setScriptNote(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Redo the interview</DialogTitle>
            <DialogDescription>Your agent asks the questions again and updates your profile and processes.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <p className="mb-3">Examples, corrections and run counts of processes you already have are kept. Tell your agent:</p>
            <CopyField text={INTERVIEW_COMMAND} />
            <p className="t-secondary mt-3">When it’s done, come back here: the page updates by itself.</p>
            {scriptNote ? <p className="t-secondary mt-3">{scriptNote}</p> : null}
          </DialogBody>
          {outdated && store.mode === 'fs' ? (
            <DialogFooter className="justify-between">
              <p className="t-secondary min-w-0 flex-1 basis-60">The questions come from a script saved in your folder, and it is not the newest.</p>
              <Button variant="secondary" onClick={() => void updateScript()}>
                Update interview script
              </Button>
            </DialogFooter>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
