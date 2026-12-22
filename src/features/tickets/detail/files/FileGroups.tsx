import { findUser } from '@/entities/user/model/directory';
import type { UserDirectory } from '@/entities/user/model/directory';
import type { Attachment } from '@/entities/ticket/model/ticket';
import { groupAttachments } from '@/entities/ticket/lib/attachments';
import { FileTile } from './FileTile';

interface FileGroupsProps {
  files: readonly Attachment[];
  directory: UserDirectory;
}

export function FileGroups({ files, directory }: FileGroupsProps) {
  return groupAttachments(files).map(group => (
    <div key={group.kind} className="fgroup">
      <h4>{group.label}</h4>
      <div className="files">
        {group.items.map(file => (
          <FileTile key={file.id} file={file} author={findUser(directory, file.by)} />
        ))}
      </div>
    </div>
  ));
}
