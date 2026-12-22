import { Icon } from '@/shared/ui/Icon';
import { LIMITS } from '@/shared/config/limits';
import { ACCEPT } from '@/entities/ticket/lib/files';
import { useFileDrop } from '@/shared/lib/hooks/use-file-drop';
import type { NewFile } from '../model/use-new-files';

interface FilesFieldProps {
  files: readonly NewFile[];
  problems: readonly string[];
  disabled: boolean;
  onAdd: (files: File[]) => void;
  onRemove: (key: string) => void;
}

export function FilesField({ files, problems, disabled, onAdd, onRemove }: FilesFieldProps) {
  const drop = useFileDrop(!disabled, onAdd);
  return (
    <div className="field">
      <span className="flabel">Фото или видео — по желанию</span>
      <label className={drop.over ? 'drop over' : 'drop'} {...drop.handlers}>
        <Icon name="camera" />
        <span>
          Перетащите файлы сюда или <u>выберите</u>
        </span>
        <span className="hint">
          Фото и PDF до {LIMITS.imageBytes / 1e6} МБ, видео до {LIMITS.videoBytes / 1e6} МБ, не
          больше {LIMITS.maxFilesPerTicket} файлов
        </span>
        <input
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          disabled={disabled}
          onChange={e => {
            onAdd([...(e.target.files ?? [])]);
            e.target.value = '';
          }}
        />
      </label>
      <div className="thumbs">
        {files.map(({ key, file, url }) => (
          <div key={key} className="thumb">
            <div className="th">{url ? <img src={url} alt="" /> : <Icon name="file-text" />}</div>
            <span>{file.name}</span>
            <button
              type="button"
              aria-label={`Убрать ${file.name}`}
              disabled={disabled}
              onClick={() => onRemove(key)}
            >
              <Icon name="x" size="s" />
            </button>
          </div>
        ))}
      </div>
      {problems.length > 0 && (
        <p className="err" role="alert">
          {problems.join(' ')}
        </p>
      )}
    </div>
  );
}
