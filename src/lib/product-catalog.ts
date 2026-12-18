import { MODELS, filterModels } from './model-catalog';

export const LEGO_MODELS = MODELS.filter(model => Boolean(model.source));
export const ORIGINAL_MODELS = MODELS.filter(model => !model.source);
export const PRODUCT_THEMES = [
  { id: 'nature', label: '自然与植物', image: '10349-1' },
  { id: 'architecture', label: '建筑', image: '31153-1' },
  { id: 'vehicles', label: '交通工具', image: '10298-1' },
  { id: 'animals', label: '动物', image: '40440-1' },
  { id: 'characters', label: '人物', image: '41598-1' },
] as const;
export const PRODUCT_YEARS = [...new Set(LEGO_MODELS.map(model => model.year))].sort((a, b) => b - a);
export const PIECE_RANGES = [
  { id: 'all', label: '全部数量', min: 0, max: Infinity },
  { id: 'small', label: '100 块以内', min: 0, max: 99 },
  { id: 'medium', label: '100 至 499 块', min: 100, max: 499 },
  { id: 'large', label: '500 块及以上', min: 500, max: Infinity },
] as const;
export const PRODUCT_SORTS = [
  { id: 'year-desc', label: '年份从新到旧' },
  { id: 'year-asc', label: '年份从旧到新' },
  { id: 'parts-asc', label: '教程零件从少到多' },
  { id: 'parts-desc', label: '教程零件从多到少' },
] as const;

export interface ProductFilters {
  query: string;
  category: string;
  year: string;
  pieces: string;
  sort: string;
}

export function normalizeProductFilters(raw: Partial<ProductFilters>): ProductFilters {
  return {
    query: raw.query ?? '',
    category: PRODUCT_THEMES.some(theme => theme.id === raw.category) ? raw.category! : 'all',
    year: PRODUCT_YEARS.some(year => String(year) === raw.year) ? raw.year! : 'all',
    pieces: PIECE_RANGES.some(range => range.id === raw.pieces) ? raw.pieces! : 'all',
    sort: PRODUCT_SORTS.some(sort => sort.id === raw.sort) ? raw.sort! : 'year-desc',
  };
}

export function getProducts(raw: Partial<ProductFilters>) {
  const filters = normalizeProductFilters(raw);
  const range = PIECE_RANGES.find(item => item.id === filters.pieces)!;
  const products = filterModels(filters.query, filters.category).filter(model =>
    model.source && (filters.year === 'all' || String(model.year) === filters.year) &&
    model.parts >= range.min && model.parts <= range.max,
  );
  return products.sort((a, b) => {
    let order = b.year - a.year;
    if (filters.sort === 'year-asc') order = a.year - b.year;
    if (filters.sort === 'parts-asc') order = a.parts - b.parts;
    if (filters.sort === 'parts-desc') order = b.parts - a.parts;
    return order || a.id.localeCompare(b.id, 'en', { numeric: true });
  });
}
