import { Avatar } from '@/shared/ui/Avatar';
import { Icon } from '@/shared/ui/Icon';
import { ago } from '@/shared/lib/format/format';
import type { Comment } from '@/entities/ticket/model/ticket';
import type { UserId } from '@/shared/config/ids';
import { findUser, type UserDirectory } from '@/entities/user/model/directory';

interface ChatProps {
  comments: readonly Comment[];
  directory: UserDirectory;
  meId: UserId;
}

export function Chat({ comments, directory, meId }: ChatProps) {
  if (!comments.length) {
    return <p className="small muted">Пока тихо. Здесь можно уточнить детали с исполнителем.</p>;
  }
  return (
    <div className="chat">
      {comments.map(c => {
        const author = findUser(directory, c.author);
        const mine = c.author === meId;
        return (
          <div
            key={c.id}
            className={['msg', mine && 'me', c.internal && 'int'].filter(Boolean).join(' ')}
          >
            <Avatar name={author?.name} />
            <div className="bb">
              <p className="bh">
                <b>{mine ? 'Вы' : author?.name}</b>
                {c.internal && (
                  <span>
                    <Icon name="lock" size="s" /> служебный, заявитель не видит
                  </span>
                )}
                <span>{ago(c.at)}</span>
              </p>
              <p className="bt">{c.text}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
