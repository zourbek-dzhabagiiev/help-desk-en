import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '@/shared/ui';
import type { Me } from '@/shared/auth';
import { useTickets } from '@/entities/ticket';
import { searchTarget } from './find-ticket';

interface TicketSearchProps {
  me: Me;
  /* The current ticket list filter, mirrored by the field. When it changes, the caller remounts the field (key) */
  initial: string;
  /* On phones the search expands over the header */
  expanded: boolean;
  onCollapse: () => void;
}

const isTypingTarget = (t: EventTarget | null): boolean =>
  t instanceof Element && !!t.closest('input, textarea, select, [contenteditable]');

export function TicketSearch({ me, initial, expanded, onCollapse }: TicketSearchProps) {
  const navigate = useNavigate();
  const { data: tickets = [] } = useTickets();
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(initial);

  useEffect(() => {
    if (expanded) input.current?.focus();
  }, [expanded]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || isTypingTarget(e.target)) return;
      e.preventDefault();
      input.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    void navigate(searchTarget(tickets, value, me));
  };

  return (
    <form className="search" role="search" onSubmit={submit}>
      <label className="sr-only" htmlFor="gq">
        Find a ticket by number or subject
      </label>
      <Icon name="search" size="s" />
      <input
        ref={input}
        id="gq"
        type="search"
        placeholder="Ticket number or subject"
        autoComplete="off"
        value={value}
        onChange={e => setValue(e.target.value)}
        onBlur={() => setTimeout(() => !input.current?.value && onCollapse(), 150)}
        onKeyDown={e => {
          if (e.key !== 'Escape') return;
          setValue('');
          input.current?.blur();
          onCollapse();
        }}
      />
    </form>
  );
}
