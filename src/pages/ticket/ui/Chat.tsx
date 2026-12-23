import { Avatar, Icon } from '@/shared/ui';
import { ago } from '@/shared/lib/format';
import type { Comment } from '@/entities/ticket';
import type { UserId } from '@/shared/config';
import { findUser, type UserDirectory } from '@/entities/user';

interface ChatProps {
  comments: readonly Comment[];
  directory: UserDirectory;
  meId: UserId;
}

export function Chat({ comments, directory, meId }: ChatProps) {
  if (!comments.length) {
    return (
      <p className="small muted">Nothing here yet. You can clarify details with the technician.</p>
    );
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
                <b>{mine ? 'You' : author?.name}</b>
                {c.internal && (
                  <span>
                    <Icon name="lock" size="s" /> internal, hidden from the requester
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
