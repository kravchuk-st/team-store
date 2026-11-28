import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ImplantService } from './implant.service';
import { ImplantDto } from '../models/implant.model';

describe('ImplantService', () => {
  let service: ImplantService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ImplantService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests the catalog json with GET', () => {
    service.getAll().subscribe();
    const req = http.expectOne('/data/implants.json');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('emits the loaded implants', () => {
    const data = [{ id: 'a', name: 'A', price: 1, category: 'head' }] as ImplantDto[];
    let result: ImplantDto[] | undefined;
    service.getAll().subscribe((r) => (result = r));
    http.expectOne('/data/implants.json').flush(data);
    expect(result).toEqual(data);
  });

  it('propagates http errors', () => {
    let failed = false;
    service.getAll().subscribe({ error: () => (failed = true) });
    http
      .expectOne('/data/implants.json')
      .flush('boom', { status: 500, statusText: 'Server Error' });
    expect(failed).toBe(true);
  });
});
