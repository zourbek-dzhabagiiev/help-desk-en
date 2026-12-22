import { Icon } from '@/shared/ui/Icon';
import { ACCEPT } from '@/entities/ticket/lib/files';
import type { PickedPhoto } from '../model/use-after-photos';

interface AfterPhotosProps {
  picked: readonly PickedPhoto[];
  problems: readonly string[];
  onPick: (files: File[]) => void;
}

export function AfterPhotos({ picked, problems, onPick }: AfterPhotosProps) {
  return (
    <div className="field">
      <span className="flabel">Фото «после» — по желанию</span>
      <label className="drop">
        <Icon name="camera" />
        <span>Добавить фото результата</span>
        <input
          type="file"
          accept={ACCEPT}
          multiple
          className="sr-only"
          onChange={e => {
            onPick([...(e.target.files ?? [])]);
            e.target.value = '';
          }}
        />
      </label>
      <div className="thumbs">
        {picked.map(({ file, url }) => (
          <div key={`${file.name}-${file.size}-${file.lastModified}`} className="thumb">
            <div className="th">{url ? <img src={url} alt="" /> : <Icon name="file-text" />}</div>
            <span>{file.name}</span>
          </div>
        ))}
      </div>
      {problems.length > 0 && <p className="err">{problems.join(' ')}</p>}
    </div>
  );
}
