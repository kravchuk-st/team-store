import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { Header } from './header';
import { CartService } from '../../core/services/cart.service';
import { makeImplant, stubLocalStorage } from '../../testing/test-helpers';

describe('Header', () => {
  let fixture: ComponentFixture<Header>;
  let cartService: CartService;
  const el = () => fixture.nativeElement as HTMLElement;

  beforeEach(async () => {
    stubLocalStorage();
    await TestBed.configureTestingModule({
      imports: [Header],
      providers: [provideRouter([])],
    }).compileComponents();
    cartService = TestBed.inject(CartService);
    fixture = TestBed.createComponent(Header);
    fixture.detectChanges();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('renders navigation links', () => {
    const hrefs = Array.from(el().querySelectorAll('nav a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['/about', '/catalog', '/cart']);
  });

  it('shows 0 in the cart badge initially', () => {
    expect(fixture.componentInstance.cartCount()).toBe(0);
    const link = el().querySelector('a[aria-label^="Корзина"]')!;
    expect(link.getAttribute('aria-label')).toBe('Корзина, товаров: 0');
  });

  it('updates the badge when items are added', () => {
    cartService.add(makeImplant({ id: 'a', price: 1 }));
    cartService.add(makeImplant({ id: 'b', price: 1 }));
    fixture.detectChanges();
    const link = el().querySelector('a[aria-label^="Корзина"]')!;
    expect(link.getAttribute('aria-label')).toBe('Корзина, товаров: 2');
    expect(link.textContent).toContain('2');
  });
});
