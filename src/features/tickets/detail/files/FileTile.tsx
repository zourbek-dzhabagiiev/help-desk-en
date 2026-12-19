import { useQueryClient } from '@tanstack/react-query';
import { Icon } from '@/components/Icon';
import type { IconName } from '@/components/icon-names';
import { useFailToast } from '@/components/use-fail-toast';
import { firstName, formatFileSize } from '@/domain/format';
import type { Attachment, User } from '@/domain/types';
import { attachmentUrlOptions, useAttachmentUrl } from '@/state/queries/attachments';
import { previewKind, type PreviewKind } from './attachments';
import { saveUrl } from './save-url';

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
  const qc = useQueryClient();
  const thumb = useAttachmentUrl(file.dl, kind === 'image' && !file.url);
  const src = file.url || thumb.data;

  const download = async () => {
    try {
      saveUrl(await qc.fetchQuery(attachmentUrlOptions(file.dl)), file.name);
    } catch (error) {
      failToast(error);
    }
  };

  return (
    <button
      type="button"
      className="file"
      title={`Скачать ${file.name}`}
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
