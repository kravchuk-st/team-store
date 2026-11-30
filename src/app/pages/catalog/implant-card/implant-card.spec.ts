import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImplantCard } from './implant-card';
import { makeImplant } from '../../../testing/test-helpers';

describe('ImplantCard', () => {
  let fixture: ComponentFixture<ImplantCard>;
  const implant = makeImplant({
    id: 'head-1',
    name: 'Оптика «Ирис»',
    description: 'Ночное зрение',
    price: 4200,
    imageUrl: '/implants/head-1.png',
  });

  const button = () => fixture.nativeElement.querySelector('button') as HTMLButtonElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ImplantCard] }).compileComponents();
    fixture = TestBed.createComponent(ImplantCard);
    fixture.componentRef.setInput('implant', implant);
    fixture.detectChanges();
  });

  it('renders name, description and price', () => {
    const text: string = fixture.nativeElement.textContent;
    expect(text).toContain('Оптика «Ирис»');
    expect(text).toContain('Ночное зрение');
    expect(text).toContain('4200 ¥');
  });

  it('renders the image with src and alt', () => {
    const img = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('/implants/head-1.png');
    expect(img.alt).toBe('Оптика «Ирис»');
  });

  it('shows an enabled add button when not in cart', () => {
    expect(button().disabled).toBe(false);
    expect(button().textContent).toContain('В корзину');
  });

  it('emits the implant when the button is clicked', () => {
    const emitted: unknown[] = [];
    fixture.componentInstance.add.subscribe((v) => emitted.push(v));
    button().click();
    expect(emitted).toEqual([implant]);
  });

  it('disables the button and changes label when in cart', () => {
    fixture.componentRef.setInput('inCart', true);
    fixture.detectChanges();
    expect(button().disabled).toBe(true);
    expect(button().textContent).toContain('В корзине');
  });

  it('does not emit from onAdd() when already in cart', () => {
    fixture.componentRef.setInput('inCart', true);
    const emitted: unknown[] = [];
    fixture.componentInstance.add.subscribe((v) => emitted.push(v));
    fixture.componentInstance.onAdd();
    expect(emitted).toEqual([]);
  });
});
