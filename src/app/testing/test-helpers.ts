import { vi } from 'vitest';
import { ImplantDto } from '../core/models/implant.model';

export function makeImplant(
  partial: Partial<ImplantDto> & Pick<ImplantDto, 'id'>,
): ImplantDto {
  return {
    name: partial.id,
    description: '',
    category: 'chip',
    type: 'C',
    compatibleTypes: [],
    price: 100,
    imageUrl: '/implants/placeholder.svg',
    incompatibleWith: [],
    recommendedWith: [],
    ...partial,
  };
}

/** Replaces global localStorage with an in-memory fake. Call vi.unstubAllGlobals() to undo. */
export function stubLocalStorage(initial: Record<string, string> = {}): void {
  const data = new Map(Object.entries(initial));
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
    clear: () => data.clear(),
  });
}
