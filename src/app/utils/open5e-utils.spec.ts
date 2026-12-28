import { classesFixture, monstersFixture, spellsFixture } from '../testing/open5e-fixtures';
import {
  abilityModifier,
  abilityName,
  alignmentName,
  challengeLabel,
  challengeValue,
  className,
  entryKey,
  filterClasses,
  formatSpeed,
  isConcentration,
  isGrimoireList,
  isRitual,
  kindLabel,
  normalizeText,
  paragraphs,
  plainText,
  schoolName,
  sizeName,
  spellClasses,
  spellLevelLabel,
  totalPages,
  typeName,
} from './open5e-utils';

describe('open5e-utils', () => {
  it('traduz escolas, tipos, tamanhos, alinhamentos e classes', () => {
    expect(schoolName('Evocation')).toBe('Evocação');
    expect(schoolName('divination')).toBe('Adivinhação');
    expect(schoolName('')).toBe('');
    expect(schoolName('Chronurgy')).toBe('Chronurgy');
    expect(typeName('dragon')).toBe('Dragão');
    expect(typeName(null)).toBe('');
    expect(sizeName('Huge')).toBe('Enorme');
    expect(alignmentName('chaotic evil')).toBe('Caótico e mau');
    expect(className('Wizard')).toBe('Mago (Wizard)');
    expect(className('Artificer')).toBe('Artificer');
    expect(className('')).toBe('');
    expect(abilityName('Intelligence')).toBe('Inteligência');
    expect(abilityName('wis')).toBe('Sabedoria');
  });

  it('descreve níveis de magia', () => {
    expect(spellLevelLabel(0)).toBe('Truque');
    expect(spellLevelLabel(3)).toBe('3º nível');
    expect(spellLevelLabel(null)).toBe('Nível desconhecido');
  });

  it('lê classes, ritual e concentração da magia', () => {
    expect(spellClasses(spellsFixture[0])).toEqual(['Sorcerer', 'Wizard']);
    expect(spellClasses({ ...spellsFixture[0], dnd_class: undefined })).toEqual([]);
    expect(isRitual(spellsFixture[1])).toBe(true);
    expect(isRitual(spellsFixture[0])).toBe(false);
    expect(isConcentration(spellsFixture[1])).toBe(true);
    expect(isConcentration(spellsFixture[0])).toBe(false);
  });

  it('calcula modificadores de atributo', () => {
    expect(abilityModifier(23)).toBe('+6');
    expect(abilityModifier(10)).toBe('+0');
    expect(abilityModifier(8)).toBe('-1');
    expect(abilityModifier(undefined)).toBe('—');
  });

  it('formata deslocamento', () => {
    expect(formatSpeed(monstersFixture[0].speed)).toBe('caminhada 40 ft., voo 80 ft., natação 40 ft.');
    expect(formatSpeed({ fly: 60, hover: true })).toBe('voo 60 ft., pairar');
    expect(formatSpeed(undefined)).toBe('—');
    expect(formatSpeed({})).toBe('—');
  });

  it('lê e ordena nível de desafio', () => {
    expect(challengeLabel(monstersFixture[1])).toBe('1/4');
    expect(challengeLabel({ cr: 5 })).toBe('5');
    expect(challengeLabel({})).toBe('—');
    expect(challengeValue('1/4')).toBe(0.25);
    expect(challengeValue('10')).toBe(10);
    expect(challengeValue(undefined)).toBe(-1);
    expect(challengeValue('x')).toBe(-1);
    expect(challengeValue('1/0')).toBe(-1);
  });

  it('calcula total de páginas', () => {
    expect(totalPages(0)).toBe(1);
    expect(totalPages(24)).toBe(1);
    expect(totalPages(25)).toBe(2);
    expect(totalPages(1435)).toBe(60);
  });

  it('filtra classes por nome em inglês ou português', () => {
    expect(normalizeText(' MÁGO ')).toBe('mago');
    expect(filterClasses(classesFixture, 'mago').map((c) => c.slug)).toEqual(['wizard']);
    expect(filterClasses(classesFixture, 'barb')).toHaveLength(1);
    expect(filterClasses(classesFixture, '')).toHaveLength(3);
  });

  it('limpa markdown e separa parágrafos', () => {
    expect(plainText('**Detect** _magic_')).toBe('Detect magic');
    expect(plainText(null)).toBe('');
    expect(paragraphs(spellsFixture[0].desc)).toHaveLength(2);
    expect(paragraphs(classesFixture[0].desc)[0]).toBe('Arcane Recovery');
  });

  it('valida o grimório salvo', () => {
    expect(entryKey({ kind: 'spell', slug: 'fireball' })).toBe('spell:fireball');
    expect(isGrimoireList([{ kind: 'monster', slug: 'goblin', name: 'Goblin' }])).toBe(true);
    expect(isGrimoireList([{ kind: 'x', slug: 'a', name: 'A' }])).toBe(false);
    expect(isGrimoireList(null)).toBe(false);
    expect(kindLabel('spell')).toBe('Magia');
    expect(kindLabel('monster')).toBe('Monstro');
    expect(kindLabel('class')).toBe('Classe');
  });
});
