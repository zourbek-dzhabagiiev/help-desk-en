import { useRef, type KeyboardEvent } from 'react';
import { Icon } from './Icon';
import type { IconName } from './icon-names';
import { Pill } from './Pill';
import { rovingIndex } from './roving';
import { tabId } from './tab-ids';
import { useScrollFade } from './use-scroll-fade';

export interface TabItem<T extends string> {
  id: T;
  label: string;
  icon?: IconName;
  count?: number;
}

interface TabsProps<T extends string> {
  items: readonly TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  /* Shared id prefix that lets tabs and panel find each other */
  idBase: string;
  /* Name of the pill that flows between tabs */
  flip?: string;
}

interface TabButtonProps<T extends string> {
  item: TabItem<T>;
  idBase: string;
  selected: boolean;
  flip: string;
  onSelect: () => void;
}

function TabButton<T extends string>({
  item,
  idBase,
  selected,
  flip,
  onSelect,
}: TabButtonProps<T>) {
  return (
    <button
      type="button"
      className="tab"
      role="tab"
      id={tabId(idBase, item.id)}
      aria-controls={`${idBase}-panel`}
      aria-selected={selected}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
    >
      {selected && <Pill name={flip} />}
      {item.icon && <Icon name={item.icon} size="s" />}
      {item.label}
      {item.count !== undefined && (
        <>
          {' '}
          <span className="n">{item.count}</span>
        </>
      )}
    </button>
  );
}

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  label,
  idBase,
  flip = 'tabs',
}: TabsProps<T>) {
  const list = useRef<HTMLDivElement>(null);
  useScrollFade(list);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const index = items.findIndex(item => item.id === value);
    const target = rovingIndex(e.key, index, items.length, 'horizontal');
    const next = target === null ? undefined : items[target];
    if (!next) return;
    e.preventDefault();
    onChange(next.id);
    list.current?.querySelector<HTMLElement>(`#${CSS.escape(tabId(idBase, next.id))}`)?.focus();
  };

  return (
    <div ref={list} className="tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
      {items.map(item => (
        <TabButton
          key={item.id}
          item={item}
          idBase={idBase}
          selected={item.id === value}
          flip={flip}
          onSelect={() => onChange(item.id)}
        />
      ))}
    </div>
  );
}
