import { BUILDINGS } from '@/shared/config/campus';
import { PRIORITY } from '@/shared/config/priority';
import type { Category } from '@/entities/ticket/model/ticket';
import type { User } from '@/shared/auth/user';
import type { ListQuery } from './query';

export type Option = readonly [value: string, label: string];

export interface FieldSpec {
  name: string;
  label: string;
  value: string;
  options: readonly Option[];
}

export interface FilterFieldsInput {
  query: ListQuery;
  rootCategories: readonly Category[];
  /* Список исполнителей есть только у администратора; без него фильтра по исполнителю нет */
  executors: readonly User[] | null;
  showPriority: boolean;
}

const SORTS: readonly Option[] = [
  ['due', 'Сначала горящие'],
  ['new', 'Сначала новые'],
  ['old', 'Сначала старые'],
];

const person = (u: User): Option => [String(u.id), u.name];

/* Какие поля фильтров показать и с какими вариантами: набор зависит от роли */
export function filterFieldSpecs(input: FilterFieldsInput): FieldSpec[] {
  const { query, rootCategories, executors, showPriority } = input;
  const specs: (FieldSpec | false)[] = [
    showPriority && {
      name: 'prio',
      label: 'Приоритет',
      value: query.prio,
      options: [['', 'Любой'], ...Object.entries(PRIORITY).map(([k, p]): Option => [k, p.l])],
    },
    {
      name: 'cat',
      label: 'Категория',
      value: query.cat,
      options: [
        ['', 'Все категории'],
        ...rootCategories.map((c): Option => [String(c.id), c.name]),
      ],
    },
    {
      name: 'bld',
      label: 'Корпус',
      value: query.bld,
      options: [['', 'Оба корпуса'], ...Object.entries(BUILDINGS)],
    },
    executors !== null && {
      name: 'asg',
      label: 'Исполнитель',
      value: query.asg,
      options: [['', 'Любой'], ['none', 'Не назначен'], ...executors.map(person)],
    },
    { name: 'sort', label: 'Порядок', value: query.sort, options: SORTS },
  ];
  return specs.filter((s): s is FieldSpec => s !== false);
}
