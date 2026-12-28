import { Injectable, computed, signal } from '@angular/core';
import { GrimoireEntry } from '../models/open5e.models';
import { entryKey, isGrimoireList } from '../utils/open5e-utils';

export const GRIMOIRE_KEY = 'open5e-grimoire:grimorio';

function read(): GrimoireEntry[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(GRIMOIRE_KEY) ?? '[]');
    return isGrimoireList(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class GrimoireService {
  private readonly state = signal<GrimoireEntry[]>(read());

  readonly items = this.state.asReadonly();
  readonly count = computed(() => this.state().length);

  has(kind: GrimoireEntry['kind'], slug: string): boolean {
    return this.state().some((e) => e.kind === kind && e.slug === slug);
  }

  countByKind(kind: GrimoireEntry['kind']): number {
    return this.state().filter((e) => e.kind === kind).length;
  }

  /** Adiciona ou remove a entrada. Retorna true se passou a estar salva. */
  toggle(entry: GrimoireEntry): boolean {
    const exists = this.has(entry.kind, entry.slug);
    this.persist(exists ? this.state().filter((e) => entryKey(e) !== entryKey(entry)) : [entry, ...this.state()]);
    return !exists;
  }

  remove(kind: GrimoireEntry['kind'], slug: string): void {
    this.persist(this.state().filter((e) => !(e.kind === kind && e.slug === slug)));
  }

  clear(): void {
    this.persist([]);
  }

  private persist(list: GrimoireEntry[]): void {
    this.state.set(list);
    try {
      localStorage.setItem(GRIMOIRE_KEY, JSON.stringify(list));
    } catch {
      // Armazenamento indisponível: mantém apenas em memória.
    }
  }
}
