import { useState } from 'react';
import { Dialog } from '@/components/Dialog';
import { useToast } from '@/components/toast-context';
import type { PickableRole } from '@/domain/constants/roles';
import type { User } from '@/domain/types';
import { workingRole } from '@/domain/user-roles';
import { useApproveUser, useBlockUser, useSetUserRole } from '@/state/mutations/users';
import { RolePicker } from './RolePicker';

export type UserDialogKind = 'approve' | 'roles' | 'block';

interface UserDialogProps {
  kind: UserDialogKind;
  user: User;
  onClose: () => void;
}

const Who = ({ user }: { user: User }) => (
  <p className="small">
    {user.name}, {user.email}
  </p>
);

function ApproveDialog({ user, onClose }: Omit<UserDialogProps, 'kind'>) {
  const toast = useToast();
  const approve = useApproveUser();
  const [role, setRole] = useState<PickableRole>('employee');
  return (
    <Dialog
      title="Подтвердить аккаунт"
      ok="Подтвердить"
      cancel="Отмена"
      onClose={onClose}
      onSubmit={async () => {
        await approve.mutateAsync({ user, role });
        toast(`${user.name}: аккаунт подтверждён`);
      }}
    >
      <Who user={user} />
      <RolePicker value={role} onChange={setRole} />
    </Dialog>
  );
}

function RolesDialog({ user, onClose }: Omit<UserDialogProps, 'kind'>) {
  const toast = useToast();
  const setRole = useSetUserRole();
  const [role, pick] = useState<PickableRole>(workingRole(user.roles));
  return (
    <Dialog
      title="Роль пользователя"
      ok="Сохранить"
      cancel="Отмена"
      onClose={onClose}
      onSubmit={async () => {
        await setRole.mutateAsync({ user, role });
        toast('Роль сохранена');
      }}
    >
      <Who user={user} />
      <RolePicker value={role} onChange={pick} />
    </Dialog>
  );
}

function BlockDialog({ user, onClose }: Omit<UserDialogProps, 'kind'>) {
  const toast = useToast();
  const block = useBlockUser();
  return (
    <Dialog
      title="Заблокировать пользователя?"
      ok="Заблокировать"
      cancel="Отмена"
      danger
      onClose={onClose}
      onSubmit={async () => {
        await block.mutateAsync({ user });
        toast(`${user.name} заблокирован`);
      }}
    >
      <p>
        {user.name} не сможет войти. Разблокировать можно в админке Django — в API такого действия
        нет.
      </p>
    </Dialog>
  );
}

export function UserDialog({ kind, ...rest }: UserDialogProps) {
  if (kind === 'approve') return <ApproveDialog {...rest} />;
  if (kind === 'roles') return <RolesDialog {...rest} />;
  return <BlockDialog {...rest} />;
}
