import type { CategoryDto, LocationDto } from '@/shared/api/dto';
import type { Building, Zone } from '@/shared/config/campus';

type Group = [slug: string, name: string, children: string[]];

const GROUPS: Group[] = [
  ['plumbing', 'Сантехника', ['Протечка', 'Засор', 'Кран или бачок']],
  ['electricity', 'Электрика', ['Нет света', 'Розетка не работает']],
  ['furniture', 'Мебель', ['Стул или кресло', 'Стол']],
  ['cleaning', 'Уборка', ['Разлив', 'Мусор']],
  ['it', 'Интернет и техника', ['Wi-Fi', 'Компьютер', 'Проектор']],
  ['hvac', 'Климат', ['Жарко или холодно', 'Вентиляция']],
  ['doors', 'Двери и замки', ['Замок', 'Доводчик']],
];

/* Разделы получают id 1–7, подкатегории — с 101 по порядку */
export const CATEGORIES: CategoryDto[] = (() => {
  let child = 100;
  return GROUPS.flatMap(([slug, name, children], i) => [
    { id: i + 1, name, slug, parent: null, is_active: true },
    ...children.map((title, j) => ({
      id: ++child,
      name: title,
      slug: `${slug}-${j + 1}`,
      parent: i + 1,
      is_active: true,
    })),
  ]);
})();

type Room = [building: Building, floor: number, zone: Zone, name: string];

const ROOMS: Room[] = [
  ['A', 1, 'cluster', 'Кластер «Север»'],
  ['A', 1, 'kitchen', 'Кухня 1 этажа'],
  ['A', 1, 'wc', 'Санузел 1 этажа'],
  ['A', 2, 'cluster', 'Кластер «Юг»'],
  ['A', 2, 'meeting', 'Переговорная 201'],
  ['A', 2, 'game', 'Игровая'],
  ['A', 3, 'cluster', 'Кластер «Горы»'],
  ['A', 3, 'tech', 'Серверная'],
  ['B', 1, 'meeting', 'Переговорная «Башня»'],
  ['B', 1, 'kitchen', 'Кухня корпуса Б'],
  ['B', 2, 'cluster', 'Кластер «Река»'],
  ['B', 2, 'wc', 'Санузел 2 этажа'],
];

export const LOCATIONS: LocationDto[] = ROOMS.map(([building, floor, zone, name], i) => ({
  id: i + 1,
  building,
  floor,
  zone,
  name,
  is_active: true,
}));
