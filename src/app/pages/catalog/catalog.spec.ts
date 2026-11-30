import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Observable, Subject, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { Catalog } from './catalog';
import { ImplantService } from '../../core/services/implant.service';
import { CartService } from '../../core/services/cart.service';
import { ImplantDto } from '../../core/models/implant.model';
import { makeImplant, stubLocalStorage } from '../../testing/test-helpers';

const data: ImplantDto[] = [
  makeImplant({ id: 'h1', name: 'Оптика', description: 'Зрение', category: 'head', price: 4200 }),
  makeImplant({ id: 'b1', name: 'Каркас', description: 'Скелет', category: 'body', price: 9000 }),
  makeImplant({ id: 'c1', name: 'Чип', description: 'Реакция', category: 'chip', price: 1500 }),
];

describe('Catalog page', () => {
  let fixture: ComponentFixture<Catalog>;
  let cartService: CartService;

  const el = () => fixture.nativeElement as HTMLElement;
  const component = () => fixture.componentInstance;
  const cards = () => el().querySelectorAll('app-implant-card');
  const visibleIds = () => component().visibleImplants().map((i) => i.id);

  async function setup(getAll: () => Observable<ImplantDto[]> = () => of(data)) {
    stubLocalStorage();
    await TestBed.configureTestingModule({
      imports: [Catalog],
      providers: [{ provide: ImplantService, useValue: { getAll } }],
    }).compileComponents();
    cartService = TestBed.inject(CartService);
    fixture = TestBed.createComponent(Catalog);
    fixture.detectChanges();
  }

  afterEach(() => vi.unstubAllGlobals());

  describe('loading', () => {
    it('shows a loading message until data arrives', async () => {
      const subject = new Subject<ImplantDto[]>();
      await setup(() => subject);
      expect(component().loading()).toBe(true);
      expect(el().textContent).toContain('Загрузка');

      subject.next(data);
      fixture.detectChanges();
      expect(component().loading()).toBe(false);
      expect(cards()).toHaveLength(3);
    });

    it('shows an error message when loading fails', async () => {
      await setup(() => throwError(() => new Error('fail')));
      expect(component().loading()).toBe(false);
      expect(component().error()).toBe('Не удалось загрузить каталог');
      expect(el().textContent).toContain('Не удалось загрузить каталог');
      expect(cards()).toHaveLength(0);
    });

    it('renders a card for each implant', async () => {
      await setup();
      expect(cards()).toHaveLength(3);
      expect(component().implants()).toEqual(data);
    });
  });

  describe('search', () => {
    beforeEach(async () => setup());

    it('filters implants by the search text', () => {
      component().onSearch('чип');
      fixture.detectChanges();
      expect(visibleIds()).toEqual(['c1']);
      expect(cards()).toHaveLength(1);
    });

    it('shows an empty message when nothing matches', () => {
      component().onSearch('нет такого');
      fixture.detectChanges();
      expect(el().textContent).toContain('Ничего не найдено');
      expect(cards()).toHaveLength(0);
    });

    it('filters through the real input element', async () => {
      const input = el().querySelector('input') as HTMLInputElement;
      input.value = 'каркас';
      input.dispatchEvent(new Event('input'));
      await fixture.whenStable();
      fixture.detectChanges();
      expect(visibleIds()).toEqual(['b1']);
    });
  });

  describe('sorting', () => {
    beforeEach(async () => setup());

    it('does not sort by default', () => {
      expect(component().sortBy()).toBeNull();
      expect(visibleIds()).toEqual(['h1', 'b1', 'c1']);
    });

    it('sorts by price ascending and descending', () => {
      component().onSortByChange('price');
      expect(visibleIds()).toEqual(['c1', 'h1', 'b1']);
      component().selectSortDir('desc');
      expect(visibleIds()).toEqual(['b1', 'h1', 'c1']);
    });

    it('treats an empty select value as no sorting', () => {
      component().onSortByChange('price');
      component().onSortByChange('');
      expect(component().sortBy()).toBeNull();
    });

    it('groups by category when sorting by category', () => {
      component().onSortByChange('category');
      fixture.detectChanges();
      expect(component().groupedByCategory()).toBe(true);
      expect(component().categoryGroups().map((g) => g.category)).toEqual(['head', 'body', 'chip']);
      expect(el().querySelectorAll('section section')).toHaveLength(3);
    });

    it('reverses group order for descending category sort', () => {
      component().onSortByChange('category');
      component().selectSortDir('desc');
      expect(component().categoryGroups().map((g) => g.category)).toEqual(['chip', 'body', 'head']);
    });

    it('does not group for other sort fields', () => {
      component().onSortByChange('price');
      expect(component().groupedByCategory()).toBe(false);
    });
  });

  describe('filters state', () => {
    beforeEach(async () => setup());

    it('reports no active filters by default', () => {
      expect(component().hasActiveFilters()).toBe(false);
    });

    it('reports active filters for search, sort field and sort direction', () => {
      component().onSearch('x');
      expect(component().hasActiveFilters()).toBe(true);
      component().resetFilters();

      component().onSortByChange('name');
      expect(component().hasActiveFilters()).toBe(true);
      component().resetFilters();

      component().selectSortDir('desc');
      expect(component().hasActiveFilters()).toBe(true);
    });

    it('treats a whitespace-only search as not active', () => {
      component().onSearch('   ');
      expect(component().hasActiveFilters()).toBe(false);
    });

    it('resetFilters restores defaults', () => {
      component().onSearch('чип');
      component().onSortByChange('price');
      component().selectSortDir('desc');
      component().resetFilters();
      expect(component().search()).toBe('');
      expect(component().sortBy()).toBeNull();
      expect(component().sortDir()).toBe('asc');
      expect(visibleIds()).toEqual(['h1', 'b1', 'c1']);
    });
  });

  describe('cart integration', () => {
    beforeEach(async () => setup());

    it('adds an implant to the cart', () => {
      component().onAdd(data[0]);
      expect(cartService.has('h1')).toBe(true);
      expect(component().isInCart('h1')).toBe(true);
      expect(component().isInCart('b1')).toBe(false);
    });

    it('adds through the card button and disables it afterwards', () => {
      const firstButton = () => cards()[0].querySelector('button') as HTMLButtonElement;
      firstButton().click();
      fixture.detectChanges();
      expect(cartService.count()).toBe(1);
      expect(firstButton().disabled).toBe(true);
    });

    it('does not add the same implant twice', () => {
      component().onAdd(data[0]);
      component().onAdd(data[0]);
      expect(cartService.count()).toBe(1);
    });
  });
});
