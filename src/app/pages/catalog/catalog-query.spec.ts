import { ImplantDto } from '../../core/models/implant.model';
import {
  CatalogQuery,
  filterAndSortImplants,
  groupImplantsByCategory,
} from './catalog-query';

function item(partial: Partial<ImplantDto> & Pick<ImplantDto, 'id'>): ImplantDto {
  return {
    name: partial.id,
    description: '',
    category: 'chip',
    type: 'C',
    compatibleTypes: [],
    price: 100,
    imageUrl: '',
    incompatibleWith: [],
    recommendedWith: [],
    ...partial,
  };
}

const base: CatalogQuery = { search: '', category: 'all', sortBy: null, sortDir: 'asc' };

const items: ImplantDto[] = [
  item({ id: 'h1', name: 'Оптика Ирис', description: 'Ночное зрение', category: 'head', type: 'C', price: 4200 }),
  item({ id: 'b1', name: 'Каркас Титан', description: 'Усиленный скелет', category: 'body', type: 'D', price: 9000 }),
  item({ id: 'l1', name: 'Прыжковые поршни', description: 'Прыжок', category: 'legs', type: 'F', price: 3000 }),
  item({ id: 'c1', name: 'Чип Скорость', description: 'Реакция', category: 'chip', type: 'A', price: 1500 }),
];

const ids = (list: ImplantDto[]) => list.map((i) => i.id);

describe('filterAndSortImplants: filtering', () => {
  it('returns all items for the default query, keeping order', () => {
    expect(ids(filterAndSortImplants(items, base))).toEqual(['h1', 'b1', 'l1', 'c1']);
  });

  it('filters by category', () => {
    expect(ids(filterAndSortImplants(items, { ...base, category: 'legs' }))).toEqual(['l1']);
  });

  it('searches by name, case-insensitive', () => {
    expect(ids(filterAndSortImplants(items, { ...base, search: 'титан' }))).toEqual(['b1']);
  });

  it('searches by description', () => {
    expect(ids(filterAndSortImplants(items, { ...base, search: 'зрение' }))).toEqual(['h1']);
  });

  it('trims the search string', () => {
    expect(ids(filterAndSortImplants(items, { ...base, search: '  чип  ' }))).toEqual(['c1']);
  });

  it('treats a whitespace-only search as empty', () => {
    expect(filterAndSortImplants(items, { ...base, search: '   ' })).toHaveLength(4);
  });

  it('combines category and search', () => {
    expect(
      filterAndSortImplants(items, { ...base, category: 'head', search: 'титан' }),
    ).toEqual([]);
  });

  it('returns an empty list when nothing matches', () => {
    expect(filterAndSortImplants(items, { ...base, search: 'zzz' })).toEqual([]);
  });

  it('handles an empty input list', () => {
    expect(filterAndSortImplants([], base)).toEqual([]);
  });
});

describe('filterAndSortImplants: sorting', () => {
  it('sorts by price ascending', () => {
    const q = { ...base, sortBy: 'price' as const };
    expect(ids(filterAndSortImplants(items, q))).toEqual(['c1', 'l1', 'h1', 'b1']);
  });

  it('sorts by price descending', () => {
    const q = { ...base, sortBy: 'price' as const, sortDir: 'desc' as const };
    expect(ids(filterAndSortImplants(items, q))).toEqual(['b1', 'h1', 'l1', 'c1']);
  });

  it('sorts by name case-insensitively', () => {
    const list = [
      item({ id: '1', name: 'banana' }),
      item({ id: '2', name: 'Apple' }),
      item({ id: '3', name: 'cherry' }),
    ];
    const q = { ...base, sortBy: 'name' as const };
    expect(ids(filterAndSortImplants(list, q))).toEqual(['2', '1', '3']);
  });

  it('sorts by category alphabetically', () => {
    const q = { ...base, sortBy: 'category' as const };
    expect(ids(filterAndSortImplants(items, q))).toEqual(['b1', 'c1', 'h1', 'l1']);
  });

  it('sorts by type', () => {
    const q = { ...base, sortBy: 'type' as const };
    expect(ids(filterAndSortImplants(items, q))).toEqual(['c1', 'h1', 'b1', 'l1']);
  });

  it('breaks ties by id in a stable order', () => {
    const list = [item({ id: 'b', price: 10 }), item({ id: 'a', price: 10 })];
    const q = { ...base, sortBy: 'price' as const };
    expect(ids(filterAndSortImplants(list, q))).toEqual(['a', 'b']);
  });

  it('does not mutate the input array', () => {
    const copy = [...items];
    filterAndSortImplants(items, { ...base, sortBy: 'price' });
    expect(items).toEqual(copy);
  });

  it('applies the sort after filtering', () => {
    const q = { ...base, category: 'head' as const, sortBy: 'price' as const };
    expect(ids(filterAndSortImplants(items, q))).toEqual(['h1']);
  });
});

describe('groupImplantsByCategory', () => {
  it('groups in head, body, legs, chip order', () => {
    const groups = groupImplantsByCategory(items);
    expect(groups.map((g) => g.category)).toEqual(['head', 'body', 'legs', 'chip']);
  });

  it('reverses group order for desc', () => {
    const groups = groupImplantsByCategory(items, 'desc');
    expect(groups.map((g) => g.category)).toEqual(['chip', 'legs', 'body', 'head']);
  });

  it('omits empty categories', () => {
    const groups = groupImplantsByCategory([items[0], items[3]]);
    expect(groups.map((g) => g.category)).toEqual(['head', 'chip']);
  });

  it('puts the right items in each group', () => {
    const list = [...items, item({ id: 'h2', category: 'head' })];
    const head = groupImplantsByCategory(list).find((g) => g.category === 'head');
    expect(ids(head!.items)).toEqual(['h1', 'h2']);
  });

  it('returns an empty array for no items', () => {
    expect(groupImplantsByCategory([])).toEqual([]);
  });
});
