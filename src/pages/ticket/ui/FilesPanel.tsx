import { Panel } from '@/shared/ui/Panel';
import { LIMITS } from '@/shared/config/limits';
import { uploadKind } from '@/entities/ticket/model/permissions';
import type { Me } from '@/shared/auth/user';
import type { Ticket } from '@/entities/ticket/model/ticket';
import { useDirectory } from '@/entities/user/api/use-directory';
import { AddFilesButton } from './AddFilesButton';
import { FileGroups } from './FileGroups';
import { useAddFiles } from '../model/use-add-files';
import { useFileDrop } from '@/shared/lib/hooks/use-file-drop';

interface FilesPanelProps {
  ticket: Ticket;
  me: Me;
}

/* Файлы заявки. Добавлять можно кнопкой или перетаскиванием на панель — если роль и статус позволяют */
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
          Файлы{' '}
          <span className="count num">
            {count} из {LIMITS.maxFilesPerTicket}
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
              ? 'Файлов пока нет. Фото помогает исполнителю взять нужные запчасти.'
              : 'Файлов нет.'}
          </p>
        )}
        <p className="err" role="alert">
          {problems.join(' ')}
        </p>
      </div>
    </Panel>
  );
}
