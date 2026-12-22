import type { CategoryDto, LocationDto } from '@/shared/api/dto';
import { mapCategory, mapLocation } from '@/domain/mappers';
import type { Category, Location } from '@/domain/types';

/* Заявка без категории показывается как «Другое» */
export const OTHER_CATEGORY: Category = {
  id: -1,
  name: 'Другое',
  parent: null,
  icon: 'ellipsis',
  active: true,
  virtual: true,
};

export interface Refs {
  categories: Category[];
  locations: Location[];
}

export const mapRefs = (cats: readonly CategoryDto[], locs: readonly LocationDto[]): Refs => ({
  categories: [...cats.map(mapCategory), OTHER_CATEGORY],
  locations: locs.map(mapLocation),
});
