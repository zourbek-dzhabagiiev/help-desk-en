import type { CategoryDto, LocationDto } from '../dto';
import { fetchAll } from '../client';

export const fetchCategories = () => fetchAll<CategoryDto>('/categories/');
export const fetchLocations = () => fetchAll<LocationDto>('/locations/');
