import { BUILDINGS, PRIORITY } from '@/shared/config';
import type { Category } from '@/entities/ticket';
import type { User } from '@/shared/auth';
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
  /* Only the administrator has the technician list; without it there is no technician filter */
  executors: readonly User[] | null;
  showPriority: boolean;
}

const SORTS: readonly Option[] = [
  ['due', 'Due soonest'],
  ['new', 'Newest first'],
  ['old', 'Oldest first'],
];

const person = (u: User): Option => [String(u.id), u.name];

/* Which filter fields to show and with which options: the set depends on the role */
export function filterFieldSpecs(input: FilterFieldsInput): FieldSpec[] {
  const { query, rootCategories, executors, showPriority } = input;
  const specs: (FieldSpec | false)[] = [
    showPriority && {
      name: 'prio',
      label: 'Priority',
      value: query.prio,
      options: [['', 'Any'], ...Object.entries(PRIORITY).map(([k, p]): Option => [k, p.l])],
    },
    {
      name: 'cat',
      label: 'Category',
      value: query.cat,
      options: [
        ['', 'All categories'],
        ...rootCategories.map((c): Option => [String(c.id), c.name]),
      ],
    },
    {
      name: 'bld',
      label: 'Building',
      value: query.bld,
      options: [['', 'Both buildings'], ...Object.entries(BUILDINGS)],
    },
    executors !== null && {
      name: 'asg',
      label: 'Technician',
      value: query.asg,
      options: [['', 'Any'], ['none', 'Unassigned'], ...executors.map(person)],
    },
    { name: 'sort', label: 'Sort', value: query.sort, options: SORTS },
  ];
  return specs.filter((s): s is FieldSpec => s !== false);
}
