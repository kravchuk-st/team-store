import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { About } from './about';

describe('About page', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [About],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('creates and lists team members', () => {
    const fixture = TestBed.createComponent(About);
    fixture.detectChanges();
    const members = fixture.componentInstance.team;
    expect(members.length).toBeGreaterThan(0);
    for (const m of members) {
      expect(fixture.nativeElement.textContent).toContain(m.name);
    }
  });
});
