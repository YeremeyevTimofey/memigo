import { FileText, Folder, FolderOpen } from 'lucide-react';

const ITEMS = [
  { Icon: FileText, name: 'README.md' },
  { Icon: FileText, name: 'AGENTS.md', note: 'for your agent' },
  { Icon: FileText, name: 'profile.md', note: 'who you are' },
  { Icon: Folder, name: 'processes', note: 'your regular work' },
  { Icon: Folder, name: 'context', note: 'people, clients, terms' },
  { Icon: Folder, name: 'skills', note: 'saved how-tos' },
];

/** What Memigo puts in the folder: plain files. The same drawing as on the site. */
export function FolderPicture() {
  return (
    <div className="start-picture">
      <div className="tree panel" role="img" aria-label={`Your folder: ${ITEMS.map((i) => i.name).join(', ')}`}>
        <p>
          <FolderOpen size={20} aria-hidden /> Your folder
        </p>
        <ul>
          {ITEMS.map(({ Icon, name, note }) => (
            <li key={name}>
              <Icon size={18} aria-hidden /> {name}
              {note ? <em>{note}</em> : null}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
