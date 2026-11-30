import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Cart } from './cart';
import { CartService } from '../../core/services/cart.service';
import { makeImplant, stubLocalStorage } from '../../testing/test-helpers';

describe('Cart page', () => {
  let fixture: ComponentFixture<Cart>;
  let cartService: CartService;

  const el = () => fixture.nativeElement as HTMLElement;
  const buttonByText = (text: string) =>
    Array.from(el().querySelectorAll('button')).find((b) => b.textContent?.includes(text));

  beforeEach(async () => {
    stubLocalStorage();
    await TestBed.configureTestingModule({
      imports: [Cart],
      providers: [provideRouter([])],
    }).compileComponents();
    cartService = TestBed.inject(CartService);
    fixture = TestBed.createComponent(Cart);
  });

  afterEach(() => vi.unstubAllGlobals());

  it('shows the empty state with a link to the catalog', () => {
    fixture.detectChanges();
    expect(el().textContent).toContain('Корзина пуста');
    expect(el().querySelector('a[href="/catalog"]')).not.toBeNull();
    expect(buttonByText('Очистить')).toBeUndefined();
  });

  it('lists items and the total', () => {
    cartService.add(makeImplant({ id: 'a', name: 'Alpha', price: 100 }));
    cartService.add(makeImplant({ id: 'b', name: 'Beta', price: 250 }));
    fixture.detectChanges();
    expect(el().querySelectorAll('li')).toHaveLength(2);
    expect(el().textContent).toContain('Alpha');
    expect(el().textContent).toContain('Beta');
    expect(el().textContent).toContain('350 ¥');
    expect(el().querySelector('a[href="/checkout"]')).not.toBeNull();
  });

  it('removes an item via its delete button', () => {
    cartService.add(makeImplant({ id: 'a', name: 'Alpha', price: 100 }));
    cartService.add(makeImplant({ id: 'b', name: 'Beta', price: 250 }));
    fixture.detectChanges();
    buttonByText('Удалить')!.click();
    fixture.detectChanges();
    expect(cartService.cart().map((i) => i.id)).toEqual(['b']);
    expect(el().querySelectorAll('li')).toHaveLength(1);
  });

  it('clears the whole cart', () => {
    cartService.add(makeImplant({ id: 'a', price: 100 }));
    fixture.detectChanges();
    buttonByText('Очистить')!.click();
    fixture.detectChanges();
    expect(cartService.count()).toBe(0);
    expect(el().textContent).toContain('Корзина пуста');
  });

  it('exposes isEmpty reactively', () => {
    expect(fixture.componentInstance.isEmpty()).toBe(true);
    cartService.add(makeImplant({ id: 'a', price: 1 }));
    expect(fixture.componentInstance.isEmpty()).toBe(false);
  });
});
