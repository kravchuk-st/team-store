import {
  addToCart,
  applyPromo,
  calcTotal,
  clearCart,
  isInCart,
  isValidPromo,
  removeFromCart,
} from './cart.logic';
import { ImplantDto } from '../models/implant.model';

function item(partial: Partial<ImplantDto> & Pick<ImplantDto, 'id' | 'price'>): ImplantDto {
  return {
    name: partial.name ?? partial.id,
    description: '',
    category: 'chip',
    type: 'C',
    compatibleTypes: [],
    imageUrl: '',
    incompatibleWith: [],
    recommendedWith: [],
    ...partial,
  };
}

describe('isInCart', () => {
  it('returns true when item with id exists', () => {
    expect(isInCart([item({ id: 'a', price: 1 })], 'a')).toBe(true);
  });

  it('returns false when item is absent', () => {
    expect(isInCart([item({ id: 'a', price: 1 })], 'b')).toBe(false);
  });

  it('returns false for empty cart', () => {
    expect(isInCart([], 'a')).toBe(false);
  });
});

describe('addToCart', () => {
  it('adds a new item to the end', () => {
    const a = item({ id: 'a', price: 1 });
    const b = item({ id: 'b', price: 2 });
    expect(addToCart([a], b)).toEqual([a, b]);
  });

  it('does not add a duplicate id', () => {
    const a = item({ id: 'a', price: 1 });
    expect(addToCart([a], item({ id: 'a', price: 999 }))).toEqual([a]);
  });

  it('does not mutate the original cart', () => {
    const cart = [item({ id: 'a', price: 1 })];
    const result = addToCart(cart, item({ id: 'b', price: 2 }));
    expect(cart).toHaveLength(1);
    expect(result).not.toBe(cart);
  });

  it('returns a new array even for a duplicate', () => {
    const cart = [item({ id: 'a', price: 1 })];
    expect(addToCart(cart, cart[0])).not.toBe(cart);
  });
});

describe('removeFromCart', () => {
  it('removes the item with matching id', () => {
    const a = item({ id: 'a', price: 1 });
    const b = item({ id: 'b', price: 2 });
    expect(removeFromCart([a, b], 'a')).toEqual([b]);
  });

  it('returns equal cart when id is not found', () => {
    const a = item({ id: 'a', price: 1 });
    expect(removeFromCart([a], 'zzz')).toEqual([a]);
  });

  it('does not mutate the original cart', () => {
    const cart = [item({ id: 'a', price: 1 })];
    removeFromCart(cart, 'a');
    expect(cart).toHaveLength(1);
  });
});

describe('clearCart', () => {
  it('returns an empty array', () => {
    expect(clearCart()).toEqual([]);
  });

  it('returns a fresh array each call', () => {
    expect(clearCart()).not.toBe(clearCart());
  });
});

describe('calcTotal', () => {
  it('returns 0 for empty cart', () => {
    expect(calcTotal([])).toBe(0);
  });

  it('sums item prices', () => {
    const cart = [item({ id: 'a', price: 100 }), item({ id: 'b', price: 250 })];
    expect(calcTotal(cart)).toBe(350);
  });

  it('handles a single item', () => {
    expect(calcTotal([item({ id: 'a', price: 4200 })])).toBe(4200);
  });
});

describe('applyPromo', () => {
  it('applies NEURAL10 as 10% off', () => {
    expect(applyPromo(1000, 'NEURAL10')).toBe(900);
  });

  it('keeps total for unknown code', () => {
    expect(applyPromo(1000, 'WRONG')).toBe(1000);
  });

  it('is case-insensitive', () => {
    expect(applyPromo(1000, 'neural10')).toBe(900);
  });

  it('trims whitespace around the code', () => {
    expect(applyPromo(1000, '  NEURAL10  ')).toBe(900);
  });

  it('keeps total for empty code', () => {
    expect(applyPromo(1000, '')).toBe(1000);
  });

  it('returns 0 for zero total', () => {
    expect(applyPromo(0, 'NEURAL10')).toBe(0);
  });

  it('returns 0 for negative total', () => {
    expect(applyPromo(-50, 'NEURAL10')).toBe(0);
  });

  it('rounds the discounted total to an integer', () => {
    expect(applyPromo(1005, 'NEURAL10')).toBe(Math.round(1005 * 0.9));
    expect(Number.isInteger(applyPromo(1005, 'NEURAL10'))).toBe(true);
  });

  it('does not treat Object.prototype keys as promo codes', () => {
    expect(applyPromo(1000, 'constructor')).toBe(1000);
  });
});

describe('isValidPromo', () => {
  it('accepts a known code', () => {
    expect(isValidPromo('NEURAL10')).toBe(true);
  });

  it('accepts a known code in any case with spaces', () => {
    expect(isValidPromo('  neural10 ')).toBe(true);
  });

  it('rejects unknown and empty codes', () => {
    expect(isValidPromo('WRONG')).toBe(false);
    expect(isValidPromo('')).toBe(false);
  });
});
