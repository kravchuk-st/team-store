import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { CartService } from './cart.service';
import { ImplantDto } from '../models/implant.model';

const KEY = 'implant-shop.cart';

function item(id: string, price: number): ImplantDto {
  return {
    id,
    name: id,
    description: '',
    category: 'chip',
    type: 'C',
    compatibleTypes: [],
    price,
    imageUrl: '',
    incompatibleWith: [],
    recommendedWith: [],
  };
}

function createStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: vi.fn((k: string) => data.get(k) ?? null),
    setItem: vi.fn((k: string, v: string) => void data.set(k, v)),
    removeItem: vi.fn((k: string) => void data.delete(k)),
    clear: vi.fn(() => data.clear()),
    data,
  };
}

function createService(storage = createStorage()) {
  vi.stubGlobal('localStorage', storage);
  TestBed.resetTestingModule();
  return { service: TestBed.inject(CartService), storage };
}

describe('CartService', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('starts empty when storage is empty', () => {
    const { service } = createService();
    expect(service.cart()).toEqual([]);
    expect(service.count()).toBe(0);
    expect(service.total()).toBe(0);
  });

  it('adds an item and updates count and total', () => {
    const { service } = createService();
    service.add(item('a', 100));
    service.add(item('b', 250));
    expect(service.count()).toBe(2);
    expect(service.total()).toBe(350);
  });

  it('ignores duplicate items', () => {
    const { service } = createService();
    service.add(item('a', 100));
    service.add(item('a', 100));
    expect(service.count()).toBe(1);
  });

  it('removes an item by id', () => {
    const { service } = createService();
    service.add(item('a', 100));
    service.add(item('b', 250));
    service.remove('a');
    expect(service.cart().map((i) => i.id)).toEqual(['b']);
    expect(service.total()).toBe(250);
  });

  it('clears the cart', () => {
    const { service } = createService();
    service.add(item('a', 100));
    service.clear();
    expect(service.count()).toBe(0);
  });

  it('reports membership with has()', () => {
    const { service } = createService();
    service.add(item('a', 100));
    expect(service.has('a')).toBe(true);
    expect(service.has('b')).toBe(false);
  });

  it('persists the cart to localStorage after each change', () => {
    const { service, storage } = createService();
    service.add(item('a', 100));
    expect(storage.setItem).toHaveBeenLastCalledWith(KEY, JSON.stringify([item('a', 100)]));
    service.clear();
    expect(storage.setItem).toHaveBeenLastCalledWith(KEY, '[]');
  });

  it('restores items from localStorage on creation', () => {
    const stored = JSON.stringify([item('a', 100), item('b', 50)]);
    const { service } = createService(createStorage({ [KEY]: stored }));
    expect(service.count()).toBe(2);
    expect(service.total()).toBe(150);
  });

  it('falls back to an empty cart on invalid JSON', () => {
    const { service } = createService(createStorage({ [KEY]: '{not json' }));
    expect(service.cart()).toEqual([]);
  });

  it('falls back to an empty cart when stored value is not an array', () => {
    const { service } = createService(createStorage({ [KEY]: '{"id":"a"}' }));
    expect(service.cart()).toEqual([]);
  });

  it('drops malformed entries from stored data', () => {
    const stored = JSON.stringify([
      item('ok', 10),
      { id: 'bad-no-price', name: 'x', category: 'chip' },
      { id: 1, name: 'x', price: 1, category: 'chip' },
      null,
      'string',
    ]);
    const { service } = createService(createStorage({ [KEY]: stored }));
    expect(service.cart().map((i) => i.id)).toEqual(['ok']);
  });

  it('survives localStorage.getItem throwing', () => {
    const storage = createStorage();
    storage.getItem.mockImplementation(() => {
      throw new Error('denied');
    });
    const { service } = createService(storage);
    expect(service.cart()).toEqual([]);
  });

  it('keeps working in memory when localStorage.setItem throws', () => {
    const storage = createStorage();
    storage.setItem.mockImplementation(() => {
      throw new Error('quota');
    });
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { service } = createService(storage);
    service.add(item('a', 100));
    expect(service.count()).toBe(1);
    expect(errorSpy).toHaveBeenCalled();
  });
});
