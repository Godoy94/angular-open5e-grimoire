import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { classesFixture, monstersFixture, page, spellsFixture } from '../testing/open5e-fixtures';
import { OPEN5E_BASE, Open5eService } from './open5e.service';

describe('Open5eService', () => {
  let service: Open5eService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(Open5eService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('busca magias com paginação, busca, nível e escola sem diferenciar maiúsculas', () => {
    service.getSpells({ search: ' fire ', level: '3', school: 'Evocation', page: 2 }).subscribe((r) => {
      expect(r.results).toHaveLength(3);
      expect(r.count).toBe(30);
      expect(r.hasNext).toBe(true);
    });
    const req = httpMock.expectOne((r) => r.url === `${OPEN5E_BASE}/spells/`);
    expect(req.request.params.get('limit')).toBe('24');
    expect(req.request.params.get('page')).toBe('2');
    expect(req.request.params.get('search')).toBe('fire');
    expect(req.request.params.get('level_int')).toBe('3');
    expect(req.request.params.get('school__iexact')).toBe('evocation');
    req.flush(page(spellsFixture, 30, 'next'));
  });

  it('omite filtros vazios e aceita truques (nível 0)', () => {
    service.getSpells({ search: '', level: '0', school: '', page: 1 }).subscribe((r) => expect(r.hasNext).toBe(false));
    const req = httpMock.expectOne((r) => r.url === `${OPEN5E_BASE}/spells/`);
    expect(req.request.params.has('search')).toBe(false);
    expect(req.request.params.has('school__iexact')).toBe(false);
    expect(req.request.params.get('level_int')).toBe('0');
    req.flush({});
  });

  it('busca monstros por nome, ND e tipo', () => {
    service.getMonsters({ search: 'dragon', cr: '1/4', type: 'Dragon', page: 1 }).subscribe((r) => expect(r.results).toHaveLength(2));
    const req = httpMock.expectOne((r) => r.url === `${OPEN5E_BASE}/monsters/`);
    expect(req.request.params.get('search')).toBe('dragon');
    expect(req.request.params.get('cr')).toBe('1/4');
    expect(req.request.params.get('type')).toBe('Dragon');
    req.flush(page(monstersFixture));
  });

  it('busca as classes', () => {
    service.getClasses().subscribe((r) => expect(r).toHaveLength(3));
    httpMock.expectOne(`${OPEN5E_BASE}/classes/`).flush(page(classesFixture));
    service.getClasses().subscribe((r) => expect(r).toEqual([]));
    httpMock.expectOne(`${OPEN5E_BASE}/classes/`).flush({});
  });

  it('propaga erro HTTP', () => {
    let failed = false;
    service.getMonsters({ search: '', cr: '', type: '', page: 1 }).subscribe({ error: () => (failed = true) });
    httpMock.expectOne((r) => r.url === `${OPEN5E_BASE}/monsters/`).flush('erro', { status: 500, statusText: 'Erro' });
    expect(failed).toBe(true);
  });
});
