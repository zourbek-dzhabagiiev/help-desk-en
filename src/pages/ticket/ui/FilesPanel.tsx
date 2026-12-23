import { Panel } from '@/shared/ui';
import { LIMITS } from '@/shared/config';
import { uploadKind, type Ticket } from '@/entities/ticket';
import type { Me } from '@/shared/auth';
import { useDirectory } from '@/entities/user';
import { AddFilesButton } from './AddFilesButton';
import { FileGroups } from './FileGroups';
import { useAddFiles } from '../model/use-add-files';
import { useFileDrop } from '@/shared/lib/hooks';

interface FilesPanelProps {
  ticket: Ticket;
  me: Me;
}

/* Ticket files. Add them with a button or by dropping onto the panel, if the role and status allow */
export function FilesPanel({ ticket, me }: FilesPanelProps) {
  const directory = useDirectory();
  const kind = uploadKind(ticket, me);
  const count = ticket.attachments.length;
  const canAdd = kind !== null && count < LIMITS.maxFilesPerTicket;
  const { add, problems, busy } = useAddFiles(ticket, kind);
  const drop = useFileDrop(kind !== null, files => void add(files));

  return (
    <Panel
      id="files"
      className={drop.over ? 'over' : undefined}
      {...drop.handlers}
      title={
        <>
          Files{' '}
          <span className="count num">
            {count} of {LIMITS.maxFilesPerTicket}
          </span>
        </>
      }
      action={
        canAdd && kind ? (
          <AddFilesButton kind={kind} busy={busy} onFiles={files => void add(files)} />
        ) : null
      }
    >
      <div className="pb">
        {count ? (
          <FileGroups files={ticket.attachments} directory={directory} />
        ) : (
          <p className="small muted">
            {kind
              ? 'No files yet. A photo helps the technician bring the right parts.'
              : 'No files.'}
          </p>
        )}
        <p className="err" role="alert">
          {problems.join(' ')}
        </p>
      </div>
    </Panel>
  );
}
