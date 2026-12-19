import { useParams } from 'react-router-dom';
import { ScreenStub } from '../ScreenStub';

export function TicketScreen() {
  const { id } = useParams();
  return (
    <ScreenStub
      title={`Заявка ${id ?? ''}`}
      crumbs={[
        { label: 'Заявки', to: '/tickets' },
        { label: id ?? '', num: true },
      ]}
    />
  );
}
