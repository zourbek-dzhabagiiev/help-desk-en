import { Icon, type IconName, useFailToast } from '@/shared/ui';
import { firstName, formatFileSize } from '@/shared/lib/format';
import { type Attachment, previewKind, type PreviewKind } from '@/entities/ticket';
import type { User } from '@/shared/auth';
import { useAttachmentUrl, useLoadAttachment } from '../api/attachments';
import { saveUrl } from '../lib/save-url';

const FALLBACK_ICON: Record<PreviewKind, IconName> = {
  image: 'image',
  video: 'video',
  pdf: 'file-text',
  other: 'image',
};

interface FileTileProps {
  file: Attachment;
  author: User | undefined;
}

export function FileTile({ file, author }: FileTileProps) {
  const failToast = useFailToast();
  const kind = previewKind(file.type);
  const load = useLoadAttachment();
  const thumb = useAttachmentUrl(file.dl, kind === 'image' && !file.url);
  const src = file.url || thumb.data;

  const download = async () => {
    try {
      saveUrl(await load(file.dl), file.name);
    } catch (error) {
      failToast(error);
    }
  };

  return (
    <button
      type="button"
      className="file"
      title={`Download ${file.name}`}
      onClick={() => void download()}
    >
      <div className="th">
        {src ? <img src={src} alt={file.name} /> : <Icon name={FALLBACK_ICON[kind]} size="l" />}
      </div>
      <span className="fn">{file.name}</span>
      <span className="muted">
        {formatFileSize(file.size)}, {firstName(author)}
      </span>
    </button>
  );
}
