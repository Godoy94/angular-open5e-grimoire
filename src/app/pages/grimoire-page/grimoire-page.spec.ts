import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { OPEN5E_BASE } from '../../services/open5e.service';
import { GRIMOIRE_KEY } from '../../services/grimoire.service';
import { classesFixture, monstersFixture, page, spellsFixture } from '../../testing/open5e-fixtures';
import { GrimoirePageComponent } from './grimoire-page';

describe('GrimoirePageComponent', () => {
  let fixture: ComponentFixture<GrimoirePageComponent>;
  let component: GrimoirePageComponent;
  let httpMock: HttpTestingController;
  const el = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const text = () => el().textContent ?? '';

  const setup = async (query: Record<string, string> = {}) => {
    localStorage.clear();
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [GrimoirePageComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap(query) } } },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(GrimoirePageComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  };

  const spellsReq = () => httpMock.expectOne((r) => r.url === `${OPEN5E_BASE}/spells/`);
  const monstersReq = () => httpMock.expectOne((r) => r.url === `${OPEN5E_BASE}/monsters/`);

  beforeEach(async () => {
    await setup();
  });

  afterEach(() => httpMock.verify());

  it('carrega magias e mostra a ficha da primeira', () => {
    fixture.detectChanges();
    expect(text()).toContain('Carregando magias');
    spellsReq().flush(page(spellsFixture, 1435, 'next'));
    fixture.detectChanges();
    expect(el().querySelectorAll('.card')).toHaveLength(3);
    expect(text()).toContain('1435 encontradas');
    expect(component.selectedSpell()?.name).toBe('Fireball');
    expect(text()).toContain('Em níveis superiores');
    expect(text()).toContain('Sorcerer, Wizard');
  });

  it('mostra erro de magias e permite tentar novamente', () => {
    fixture.detectChanges();
    spellsReq().flush('erro', { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    expect(text()).toContain('Não foi possível carregar as magias');
    component.loadSpells(1);
    spellsReq().flush(page(spellsFixture));
    fixture.detectChanges();
    expect(el().querySelectorAll('.card')).toHaveLength(3);
  });

  it('filtra magias por nível e escola', () => {
    fixture.detectChanges();
    spellsReq().flush(page(spellsFixture));
    component.spellLevel.setValue('0');
    let req = spellsReq();
    expect(req.request.params.get('level_int')).toBe('0');
    req.flush(page([spellsFixture[2]]));
    component.spellSchool.setValue('Conjuration');
    req = spellsReq();
    expect(req.request.params.get('school__iexact')).toBe('conjuration');
    req.flush(page([spellsFixture[2]]));
    fixture.detectChanges();
    expect(component.selectedSpell()?.name).toBe('Mage Hand');
    expect(text()).toContain('Truque');
  });

  it('busca magias por nome após digitação', async () => {
    fixture.detectChanges();
    spellsReq().flush(page(spellsFixture));
    component.spellSearch.setValue('detect');
    await new Promise((resolve) => setTimeout(resolve, 450));
    const req = spellsReq();
    expect(req.request.params.get('search')).toBe('detect');
    req.flush(page([spellsFixture[1]]));
    fixture.detectChanges();
    expect(text()).toContain('Ritual');
    expect(component.selectedSpell()?.name).toBe('Detect Magic');
  });

  it('pagina magias e limpa filtros', () => {
    fixture.detectChanges();
    spellsReq().flush(page(spellsFixture, 50, 'next'));
    component.loadSpells(2);
    let req = spellsReq();
    expect(req.request.params.get('page')).toBe('2');
    req.flush(page(spellsFixture, 50));
    expect(component.spellPages()).toBe(3);
    component.spellLevel.setValue('3', { emitEvent: false });
    component.clearSpellFilters();
    req = spellsReq();
    expect(req.request.params.has('level_int')).toBe(false);
    expect(req.request.params.get('page')).toBe('1');
    req.flush(page([]));
    fixture.detectChanges();
    expect(text()).toContain('Nenhuma magia corresponde aos filtros');
  });

  it('seleciona outra magia', () => {
    fixture.detectChanges();
    spellsReq().flush(page(spellsFixture));
    component.selectSpell(spellsFixture[1]);
    fixture.detectChanges();
    expect(el().querySelector('.detail h2')?.textContent).toContain('Detect Magic');
  });

  it('carrega monstros ao abrir a aba e mostra a ficha', () => {
    fixture.detectChanges();
    spellsReq().flush(page(spellsFixture));
    component.setTab('monsters');
    fixture.detectChanges();
    expect(text()).toContain('Carregando monstros');
    monstersReq().flush(page(monstersFixture, 3207, 'next'));
    fixture.detectChanges();
    expect(text()).toContain('Adult Black Dragon');
    expect(text()).toContain('Dragão');
    expect(text()).toContain('voo 80 ft.');
    expect(text()).toContain('+6');
    expect(text()).toContain('Ações lendárias');
    component.selectMonster(monstersFixture[1]);
    fixture.detectChanges();
    expect(el().querySelector('.detail h2')?.textContent).toContain('Goblin');
    expect(text()).toContain('ND 1/4');
  });

  it('filtra monstros por ND e tipo e trata erro', () => {
    fixture.detectChanges();
    spellsReq().flush(page(spellsFixture));
    component.setTab('monsters');
    monstersReq().flush(page(monstersFixture));
    component.monsterCr.setValue('1/4');
    let req = monstersReq();
    expect(req.request.params.get('cr')).toBe('1/4');
    req.flush('erro', { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    expect(text()).toContain('Não foi possível carregar os monstros');
    component.monsterType.setValue('Dragon');
    req = monstersReq();
    expect(req.request.params.get('type')).toBe('Dragon');
    req.flush(page([monstersFixture[0]]));
    component.clearMonsterFilters();
    req = monstersReq();
    expect(req.request.params.has('cr')).toBe(false);
    req.flush(page([]));
    fixture.detectChanges();
    expect(text()).toContain('Nenhum monstro corresponde aos filtros');
  });

  it('carrega classes, busca e mostra a ficha', () => {
    fixture.detectChanges();
    spellsReq().flush(page(spellsFixture));
    component.setTab('classes');
    fixture.detectChanges();
    httpMock.expectOne(`${OPEN5E_BASE}/classes/`).flush(page(classesFixture));
    fixture.detectChanges();
    expect(text()).toContain('Mago (Wizard)');
    expect(text()).toContain('School of Evocation');
    expect(text()).toContain('Arcane Recovery');
    component.classSearch.setValue('barbaro');
    fixture.detectChanges();
    expect(component.visibleClasses().map((c) => c.slug)).toEqual(['barbarian']);
    component.selectClass(classesFixture[1]);
    fixture.detectChanges();
    expect(el().querySelector('.detail h2')?.textContent).toContain('Barbarian');
  });

  it('mostra erro ao carregar classes', () => {
    fixture.detectChanges();
    spellsReq().flush(page(spellsFixture));
    component.setTab('classes');
    httpMock.expectOne(`${OPEN5E_BASE}/classes/`).flush('erro', { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    expect(text()).toContain('Não foi possível carregar as classes');
    component.loadClasses();
    httpMock.expectOne(`${OPEN5E_BASE}/classes/`).flush(page(classesFixture));
    fixture.detectChanges();
    expect(component.classes()).toHaveLength(3);
  });

  it('abre direto a aba de monstros pela URL', async () => {
    await setup({ aba: 'monstros' });
    fixture.detectChanges();
    spellsReq().flush(page(spellsFixture));
    monstersReq().flush(page(monstersFixture));
    fixture.detectChanges();
    expect(component.tab()).toBe('monsters');
  });

  it('salva magias, monstros e classes no grimório pessoal', () => {
    fixture.detectChanges();
    spellsReq().flush(page(spellsFixture));
    component.toggleSpell(spellsFixture[0]);
    component.toggleMonster(monstersFixture[1]);
    component.toggleClass(classesFixture[0]);
    fixture.detectChanges();
    expect(component.saved('spell', 'fireball')).toBe(true);
    const saved = JSON.parse(localStorage.getItem(GRIMOIRE_KEY) ?? '[]');
    expect(saved).toHaveLength(3);
    expect(saved.find((e: { slug: string }) => e.slug === 'goblin').detail).toBe('ND 1/4 · Humanoide');
    component.toggleSpell(spellsFixture[0]);
    expect(component.grimoire.count()).toBe(2);
  });
});
