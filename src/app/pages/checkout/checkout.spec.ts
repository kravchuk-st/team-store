import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Checkout } from './checkout';
import { CartService } from '../../core/services/cart.service';
import { makeImplant, stubLocalStorage } from '../../testing/test-helpers';

describe('Checkout page', () => {
  let fixture: ComponentFixture<Checkout>;
  let cartService: CartService;

  const el = () => fixture.nativeElement as HTMLElement;
  const component = () => fixture.componentInstance;

  beforeEach(async () => {
    stubLocalStorage();
    await TestBed.configureTestingModule({
      imports: [Checkout],
      providers: [provideRouter([])],
    }).compileComponents();
    cartService = TestBed.inject(CartService);
    fixture = TestBed.createComponent(Checkout);
  });

  afterEach(() => vi.unstubAllGlobals());

  function fillCart() {
    cartService.add(makeImplant({ id: 'a', price: 600 }));
    cartService.add(makeImplant({ id: 'b', price: 400 }));
  }

  it('shows the empty state when the cart is empty', () => {
    fixture.detectChanges();
    expect(el().textContent).toContain('нечего оформлять');
    expect(el().querySelector('input')).toBeNull();
  });

  it('shows subtotal and total equal before a promo is applied', () => {
    fillCart();
    fixture.detectChanges();
    expect(component().subtotal()).toBe(1000);
    expect(component().total()).toBe(1000);
    expect(el().textContent).toContain('1000 ¥');
  });

  it('applies a valid promo code', () => {
    fillCart();
    component().onPromoInput('neural10');
    component().apply();
    fixture.detectChanges();
    expect(component().discountApplied()).toBe(true);
    expect(component().total()).toBe(900);
    expect(el().textContent).toContain('Скидка по коду NEURAL10 применена');
  });

  it('shows a message for an unknown promo code and keeps the total', () => {
    fillCart();
    component().onPromoInput('BAD');
    component().apply();
    fixture.detectChanges();
    expect(component().discountApplied()).toBe(false);
    expect(component().total()).toBe(1000);
    expect(el().textContent).toContain('Промокод не найден');
  });

  it('does not apply the code until apply() is called', () => {
    fillCart();
    component().onPromoInput('NEURAL10');
    expect(component().total()).toBe(1000);
  });

  it('trims the code on apply', () => {
    fillCart();
    component().onPromoInput('  NEURAL10  ');
    component().apply();
    expect(component().appliedCode()).toBe('NEURAL10');
    expect(component().total()).toBe(900);
  });

  it('shows no promo message when nothing was applied', () => {
    fillCart();
    fixture.detectChanges();
    expect(el().textContent).not.toContain('Промокод не найден');
    expect(el().textContent).not.toContain('применена');
  });

  it('works end to end through the DOM', async () => {
    fillCart();
    fixture.detectChanges();
    const input = el().querySelector('input') as HTMLInputElement;
    input.value = 'NEURAL10';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    const apply = Array.from(el().querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Применить'),
    )!;
    apply.click();
    fixture.detectChanges();
    expect(el().textContent).toContain('900 ¥');
  });

  it('updates the total when the cart changes after a promo', () => {
    fillCart();
    component().onPromoInput('NEURAL10');
    component().apply();
    cartService.remove('b');
    expect(component().total()).toBe(540);
  });
});
