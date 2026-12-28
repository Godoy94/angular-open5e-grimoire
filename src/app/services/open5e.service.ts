import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import {
  CharacterClass,
  Monster,
  MonsterQuery,
  Open5ePage,
  PageResult,
  Spell,
  SpellQuery,
} from '../models/open5e.models';
import { PAGE_SIZE } from '../utils/open5e-utils';

export const OPEN5E_BASE = 'https://api.open5e.com/v1';

function toPage<T>(response: Open5ePage<T>): PageResult<T> {
  return {
    count: response?.count ?? 0,
    hasNext: Boolean(response?.next),
    hasPrevious: Boolean(response?.previous),
    results: Array.isArray(response?.results) ? response.results : [],
  };
}

@Injectable({ providedIn: 'root' })
export class Open5eService {
  private readonly http = inject(HttpClient);

  getSpells(query: SpellQuery): Observable<PageResult<Spell>> {
    let params = new HttpParams().set('limit', String(PAGE_SIZE)).set('page', String(query.page));
    if (query.search.trim()) params = params.set('search', query.search.trim());
    if (query.level !== '') params = params.set('level_int', query.level);
    // A escola vem com caixa inconsistente na API; school__iexact ignora maiúsculas.
    if (query.school) params = params.set('school__iexact', query.school.toLowerCase());
    return this.http.get<Open5ePage<Spell>>(`${OPEN5E_BASE}/spells/`, { params }).pipe(map(toPage));
  }

  getMonsters(query: MonsterQuery): Observable<PageResult<Monster>> {
    let params = new HttpParams().set('limit', String(PAGE_SIZE)).set('page', String(query.page));
    if (query.search.trim()) params = params.set('search', query.search.trim());
    if (query.cr) params = params.set('cr', query.cr);
    if (query.type) params = params.set('type', query.type);
    return this.http.get<Open5ePage<Monster>>(`${OPEN5E_BASE}/monsters/`, { params }).pipe(map(toPage));
  }

  getClasses(): Observable<CharacterClass[]> {
    return this.http
      .get<Open5ePage<CharacterClass>>(`${OPEN5E_BASE}/classes/`)
      .pipe(map((response) => (Array.isArray(response?.results) ? response.results : [])));
  }
}
