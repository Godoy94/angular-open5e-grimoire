import { TestBed } from '@angular/core/testing';
import { GrimoireEntry } from '../models/open5e.models';
import { GRIMOIRE_KEY, GrimoireService } from './grimoire.service';

const fireball: GrimoireEntry = { kind: 'spell', slug: 'fireball', name: 'Fireball', detail: '3º nível · Evocação' };
const goblin: GrimoireEntry = { kind: 'monster', slug: 'goblin', name: 'Goblin', detail: 'ND 1/4 · Humanoide' };

describe('GrimoireService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('alterna entradas e persiste no localStorage', () => {
    const service = TestBed.inject(GrimoireService);
    expect(service.toggle(fireball)).toBe(true);
    expect(service.toggle(goblin)).toBe(true);
    expect(service.count()).toBe(2);
    expect(service.countByKind('spell')).toBe(1);
    expect(JSON.parse(localStorage.getItem(GRIMOIRE_KEY) ?? '[]')).toHaveLength(2);
    expect(service.toggle(fireball)).toBe(false);
    expect(service.has('spell', 'fireball')).toBe(false);
  });

  it('restaura o grimório e ignora conteúdo inválido', () => {
    localStorage.setItem(GRIMOIRE_KEY, JSON.stringify([goblin]));
    expect(TestBed.inject(GrimoireService).items()[0].name).toBe('Goblin');
    TestBed.resetTestingModule();
    localStorage.setItem(GRIMOIRE_KEY, '{quebrado');
    expect(TestBed.inject(GrimoireService).count()).toBe(0);
    TestBed.resetTestingModule();
    localStorage.setItem(GRIMOIRE_KEY, JSON.stringify([{ kind: 'spell' }]));
    expect(TestBed.inject(GrimoireService).count()).toBe(0);
  });

  it('remove e limpa entradas', () => {
    const service = TestBed.inject(GrimoireService);
    service.toggle(fireball);
    service.toggle(goblin);
    service.remove('monster', 'goblin');
    expect(service.items().map((e) => e.slug)).toEqual(['fireball']);
    service.clear();
    expect(localStorage.getItem(GRIMOIRE_KEY)).toBe('[]');
  });
});
