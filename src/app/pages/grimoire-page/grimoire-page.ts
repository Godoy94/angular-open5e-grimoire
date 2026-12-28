import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Subscription, debounceTime, distinctUntilChanged } from 'rxjs';
import { CharacterClass, GrimoireKind, Monster, Spell } from '../../models/open5e.models';
import { GrimoireService } from '../../services/grimoire.service';
import { Open5eService } from '../../services/open5e.service';
import {
  CHALLENGE_RATINGS,
  MONSTER_TYPES,
  PAGE_SIZE,
  SCHOOLS,
  SPELL_LEVELS,
  abilityModifier,
  abilityName,
  alignmentName,
  challengeLabel,
  className,
  filterClasses,
  formatSpeed,
  isConcentration,
  isRitual,
  paragraphs,
  schoolName,
  sizeName,
  spellClasses,
  spellLevelLabel,
  totalPages,
  typeName,
} from '../../utils/open5e-utils';

type Tab = 'spells' | 'monsters' | 'classes';

@Component({
  selector: 'app-grimoire-page',
  imports: [ReactiveFormsModule],
  templateUrl: './grimoire-page.html',
  styleUrl: './grimoire-page.scss',
})
export class GrimoirePageComponent implements OnInit {
  private readonly api = inject(Open5eService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly grimoire = inject(GrimoireService);

  readonly tab = signal<Tab>('spells');

  readonly spellSearch = new FormControl('', { nonNullable: true });
  readonly spellLevel = new FormControl('', { nonNullable: true });
  readonly spellSchool = new FormControl('', { nonNullable: true });
  readonly monsterSearch = new FormControl('', { nonNullable: true });
  readonly monsterCr = new FormControl('', { nonNullable: true });
  readonly monsterType = new FormControl('', { nonNullable: true });
  readonly classSearch = new FormControl('', { nonNullable: true });

  readonly spells = signal<Spell[]>([]);
  readonly spellCount = signal(0);
  readonly spellPage = signal(1);
  readonly spellsLoading = signal(false);
  readonly spellsError = signal(false);

  readonly monsters = signal<Monster[]>([]);
  readonly monsterCount = signal(0);
  readonly monsterPage = signal(1);
  readonly monstersLoading = signal(false);
  readonly monstersError = signal(false);
  readonly monstersLoaded = signal(false);

  readonly classes = signal<CharacterClass[]>([]);
  readonly classesLoading = signal(false);
  readonly classesError = signal(false);
  readonly classesLoaded = signal(false);
  private readonly classTerm = signal('');

  readonly selectedSpell = signal<Spell | null>(null);
  readonly selectedMonster = signal<Monster | null>(null);
  readonly selectedClass = signal<CharacterClass | null>(null);

  readonly schools = SCHOOLS;
  readonly levels = SPELL_LEVELS;
  readonly challengeRatings = CHALLENGE_RATINGS;
  readonly monsterTypes = MONSTER_TYPES;
  readonly pageSize = PAGE_SIZE;

  readonly schoolName = schoolName;
  readonly typeName = typeName;
  readonly sizeName = sizeName;
  readonly alignmentName = alignmentName;
  readonly abilityName = abilityName;
  readonly abilityModifier = abilityModifier;
  readonly formatSpeed = formatSpeed;
  readonly challengeLabel = challengeLabel;
  readonly className = className;
  readonly spellLevelLabel = spellLevelLabel;
  readonly spellClasses = spellClasses;
  readonly isRitual = isRitual;
  readonly isConcentration = isConcentration;
  readonly paragraphs = paragraphs;

  readonly spellPages = computed(() => totalPages(this.spellCount()));
  readonly monsterPages = computed(() => totalPages(this.monsterCount()));
  readonly visibleClasses = computed(() => filterClasses(this.classes(), this.classTerm()));

  private spellsRequest?: Subscription;
  private monstersRequest?: Subscription;

  constructor() {
    this.spellSearch.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.loadSpells(1));
    this.spellLevel.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.loadSpells(1));
    this.spellSchool.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.loadSpells(1));
    this.monsterSearch.valueChanges
      .pipe(debounceTime(350), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.loadMonsters(1));
    this.monsterCr.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.loadMonsters(1));
    this.monsterType.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.loadMonsters(1));
    this.classSearch.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((v) => this.classTerm.set(v));
  }

  ngOnInit(): void {
    const tab = this.route.snapshot.queryParamMap.get('aba');
    this.loadSpells(1);
    if (tab === 'monstros') this.setTab('monsters');
    if (tab === 'classes') this.setTab('classes');
  }

  setTab(tab: Tab): void {
    this.tab.set(tab);
    if (tab === 'monsters' && !this.monstersLoaded()) this.loadMonsters(1);
    if (tab === 'classes' && !this.classesLoaded()) this.loadClasses();
  }

  loadSpells(page: number): void {
    this.spellsRequest?.unsubscribe();
    this.spellPage.set(page);
    this.spellsLoading.set(true);
    this.spellsError.set(false);
    this.spellsRequest = this.api
      .getSpells({
        search: this.spellSearch.value,
        level: this.spellLevel.value,
        school: this.spellSchool.value,
        page,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.spells.set(result.results);
          this.spellCount.set(result.count);
          this.spellsLoading.set(false);
          const selected = this.selectedSpell();
          if (!selected || !result.results.some((s) => s.slug === selected.slug)) {
            this.selectedSpell.set(result.results[0] ?? null);
          }
        },
        error: () => {
          this.spellsLoading.set(false);
          this.spellsError.set(true);
        },
      });
  }

  loadMonsters(page: number): void {
    this.monstersRequest?.unsubscribe();
    this.monsterPage.set(page);
    this.monstersLoading.set(true);
    this.monstersError.set(false);
    this.monstersLoaded.set(true);
    this.monstersRequest = this.api
      .getMonsters({
        search: this.monsterSearch.value,
        cr: this.monsterCr.value,
        type: this.monsterType.value,
        page,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          this.monsters.set(result.results);
          this.monsterCount.set(result.count);
          this.monstersLoading.set(false);
          const selected = this.selectedMonster();
          if (!selected || !result.results.some((m) => m.slug === selected.slug)) {
            this.selectedMonster.set(result.results[0] ?? null);
          }
        },
        error: () => {
          this.monstersLoading.set(false);
          this.monstersError.set(true);
        },
      });
  }

  loadClasses(): void {
    this.classesLoading.set(true);
    this.classesError.set(false);
    this.classesLoaded.set(true);
    this.api
      .getClasses()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (classes) => {
          this.classes.set(classes);
          this.classesLoading.set(false);
          if (!this.selectedClass()) this.selectedClass.set(classes[0] ?? null);
        },
        error: () => {
          this.classesLoading.set(false);
          this.classesError.set(true);
        },
      });
  }

  clearSpellFilters(): void {
    this.spellSearch.setValue('', { emitEvent: false });
    this.spellLevel.setValue('', { emitEvent: false });
    this.spellSchool.setValue('', { emitEvent: false });
    this.loadSpells(1);
  }

  clearMonsterFilters(): void {
    this.monsterSearch.setValue('', { emitEvent: false });
    this.monsterCr.setValue('', { emitEvent: false });
    this.monsterType.setValue('', { emitEvent: false });
    this.loadMonsters(1);
  }

  selectSpell(spell: Spell): void {
    this.selectedSpell.set(spell);
  }

  selectMonster(monster: Monster): void {
    this.selectedMonster.set(monster);
  }

  selectClass(characterClass: CharacterClass): void {
    this.selectedClass.set(characterClass);
  }

  toggleSpell(spell: Spell): void {
    this.grimoire.toggle({
      kind: 'spell',
      slug: spell.slug,
      name: spell.name,
      detail: `${spellLevelLabel(spell.level_int)} · ${schoolName(spell.school)}`,
    });
  }

  toggleMonster(monster: Monster): void {
    this.grimoire.toggle({
      kind: 'monster',
      slug: monster.slug,
      name: monster.name,
      detail: `ND ${challengeLabel(monster)} · ${typeName(monster.type)}`,
    });
  }

  toggleClass(characterClass: CharacterClass): void {
    this.grimoire.toggle({
      kind: 'class',
      slug: characterClass.slug,
      name: characterClass.name,
      detail: `Dado de vida ${characterClass.hit_dice ?? '—'}`,
    });
  }

  saved(kind: GrimoireKind, slug: string): boolean {
    return this.grimoire.has(kind, slug);
  }

  abilities(monster: Monster): { key: string; label: string; score: number | undefined }[] {
    return [
      { key: 'str', label: 'FOR', score: monster.strength },
      { key: 'dex', label: 'DES', score: monster.dexterity },
      { key: 'con', label: 'CON', score: monster.constitution },
      { key: 'int', label: 'INT', score: monster.intelligence },
      { key: 'wis', label: 'SAB', score: monster.wisdom },
      { key: 'cha', label: 'CAR', score: monster.charisma },
    ];
  }

  skills(monster: Monster): string {
    return Object.entries(monster.skills ?? {})
      .map(([k, v]) => `${k} ${v >= 0 ? '+' : ''}${v}`)
      .join(', ');
  }
}
