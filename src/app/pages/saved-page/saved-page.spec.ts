import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GrimoireEntry } from '../../models/open5e.models';
import { GRIMOIRE_KEY } from '../../services/grimoire.service';
import { SavedPageComponent } from './saved-page';

const entries: GrimoireEntry[] = [
  { kind: 'spell', slug: 'fireball', name: 'Fireball', detail: '3º nível · Evocação' },
  { kind: 'monster', slug: 'goblin', name: 'Goblin', detail: 'ND 1/4 · Humanoide' },
];

describe('SavedPageComponent', () => {
  let fixture: ComponentFixture<SavedPageComponent>;
  let component: SavedPageComponent;
  const text = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  const setup = async (items: GrimoireEntry[] = []) => {
    localStorage.clear();
    if (items.length) localStorage.setItem(GRIMOIRE_KEY, JSON.stringify(items));
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({ imports: [SavedPageComponent], providers: [provideRouter([])] }).compileComponents();
    fixture = TestBed.createComponent(SavedPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  it('mostra estado vazio', async () => {
    await setup();
    expect(text()).toContain('Seu grimório pessoal ainda está vazio');
  });

  it('agrupa entradas por tipo', async () => {
    await setup(entries);
    expect(text()).toContain('Fireball');
    expect(text()).toContain('Goblin');
    expect(text()).toContain('Nada salvo nesta categoria');
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('.fav-card')).toHaveLength(2);
  });

  it('remove uma entrada', async () => {
    await setup([entries[0]]);
    component.remove(entries[0]);
    fixture.detectChanges();
    expect(text()).toContain('Seu grimório pessoal ainda está vazio');
  });

  it('limpa tudo após confirmação', async () => {
    await setup(entries);
    component.clear();
    fixture.detectChanges();
    expect(text()).toContain('Confirmar limpeza');
    component.clear();
    fixture.detectChanges();
    expect(component.grimoire.count()).toBe(0);
  });
});
