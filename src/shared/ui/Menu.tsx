import { useEffect, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useMediaQuery } from '@/shared/lib/hooks';
import { Icon } from './Icon';
import type { IconName } from './icon-names';
import { placeMenu } from './menu-position';
import { rovingIndex } from './roving';

export interface MenuItem {
  label: string;
  icon?: IconName;
  badge?: number;
  danger?: boolean;
  current?: boolean;
  onSelect: () => void;
}
export type MenuEntry = MenuItem | 'separator';

interface MenuProps {
  anchor: HTMLElement;
  items: readonly MenuEntry[];
  head?: ReactNode;
  /* refocus returns focus to the button that opened the menu (after Esc) */
  onClose: (refocus: boolean) => void;
}

function useMenuBehavior(anchor: HTMLElement, sheet: boolean, onClose: MenuProps['onClose']) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!sheet && ref.current) placeMenu(ref.current, anchor);
  }, [anchor, sheet]);

  useEffect(() => {
    ref.current?.querySelector('button')?.focus();
    const outside = (e: PointerEvent) => {
      if (e.target instanceof Node && !ref.current?.contains(e.target)) onClose(false);
    };
    document.addEventListener('pointerdown', outside, true);
    return () => document.removeEventListener('pointerdown', outside, true);
  }, [onClose]);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const buttons = [...(ref.current?.querySelectorAll('button') ?? [])];
    const i = buttons.findIndex(b => b === document.activeElement);
    const target = rovingIndex(e.key, i, buttons.length, 'vertical');
    if (target !== null) {
      e.preventDefault();
      buttons[target]?.focus();
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose(true);
    } else if (e.key === 'Tab') onClose(false);
  };
  return { ref, onKeyDown };
}

function MenuRow({ item, onClose }: { item: MenuItem; onClose: MenuProps['onClose'] }) {
  return (
    <button
      type="button"
      role="menuitem"
      className={[item.danger && 'danger', item.current && 'cur'].filter(Boolean).join(' ')}
      onClick={() => {
        /* Focus returns to the menu button before selection: a dialog opened by the item remembers it */
        onClose(true);
        item.onSelect();
      }}
    >
      <Icon name={item.icon ?? 'chevron-right'} />
      <span>{item.label}</span>
      {item.badge ? <span className="badge">{item.badge}</span> : null}
    </button>
  );
}

/* A card next to the button on desktop, a bottom sheet with a backdrop on phones */
export function Menu({ anchor, items, head, onClose }: MenuProps) {
  const sheet = useMediaQuery('(max-width: 760px)');
  const { ref, onKeyDown } = useMenuBehavior(anchor, sheet, onClose);
  return createPortal(
    <>
      {sheet && <div className="menu-backdrop" />}
      <div
        ref={ref}
        className={sheet ? 'menu sheet' : 'menu'}
        role="menu"
        tabIndex={-1}
        onKeyDown={onKeyDown}
      >
        {sheet && <span className="grab" aria-hidden="true" />}
        {head}
        {items.map((item, i) =>
          item === 'separator' ? (
            <hr key={`separator-${i}`} />
          ) : (
            <MenuRow key={item.label} item={item} onClose={onClose} />
          ),
        )}
      </div>
    </>,
    document.body,
  );
}
