import { GrimoireEntry, Monster, Spell } from '../models/open5e.models';

export const PAGE_SIZE = 24;

export const SCHOOLS = [
  'Abjuration',
  'Conjuration',
  'Divination',
  'Enchantment',
  'Evocation',
  'Illusion',
  'Necromancy',
  'Transmutation',
];

export const SPELL_LEVELS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export const CHALLENGE_RATINGS = [
  '0',
  '1/8',
  '1/4',
  '1/2',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
  '17',
  '18',
  '19',
  '20',
  '21',
  '22',
  '23',
  '24',
  '25',
  '26',
  '27',
  '28',
  '29',
  '30',
];

export const MONSTER_TYPES = [
  'Aberration',
  'Beast',
  'Celestial',
  'Construct',
  'Dragon',
  'Elemental',
  'Fey',
  'Fiend',
  'Giant',
  'Humanoid',
  'Monstrosity',
  'Ooze',
  'Plant',
  'Swarm',
  'Undead',
];

const SCHOOL_PT: Record<string, string> = {
  abjuration: 'Abjuração',
  conjuration: 'Conjuração',
  divination: 'Adivinhação',
  enchantment: 'Encantamento',
  evocation: 'Evocação',
  illusion: 'Ilusão',
  necromancy: 'Necromancia',
  transmutation: 'Transmutação',
};

const TYPE_PT: Record<string, string> = {
  aberration: 'Aberração',
  beast: 'Besta',
  celestial: 'Celestial',
  construct: 'Constructo',
  dragon: 'Dragão',
  elemental: 'Elemental',
  fey: 'Fada',
  fiend: 'Corruptor',
  giant: 'Gigante',
  humanoid: 'Humanoide',
  monstrosity: 'Monstruosidade',
  ooze: 'Limo',
  plant: 'Planta',
  swarm: 'Enxame',
  undead: 'Morto-vivo',
};

const SIZE_PT: Record<string, string> = {
  tiny: 'Miúdo',
  small: 'Pequeno',
  medium: 'Médio',
  large: 'Grande',
  huge: 'Enorme',
  gargantuan: 'Imenso',
};

const ALIGNMENT_PT: Record<string, string> = {
  'lawful good': 'Leal e bom',
  'neutral good': 'Neutro e bom',
  'chaotic good': 'Caótico e bom',
  'lawful neutral': 'Leal e neutro',
  neutral: 'Neutro',
  'chaotic neutral': 'Caótico e neutro',
  'lawful evil': 'Leal e mau',
  'neutral evil': 'Neutro e mau',
  'chaotic evil': 'Caótico e mau',
  unaligned: 'Sem alinhamento',
  any: 'Qualquer alinhamento',
  'any alignment': 'Qualquer alinhamento',
};

const CLASS_PT: Record<string, string> = {
  barbarian: 'Bárbaro',
  bard: 'Bardo',
  cleric: 'Clérigo',
  druid: 'Druida',
  fighter: 'Guerreiro',
  monk: 'Monge',
  paladin: 'Paladino',
  ranger: 'Patrulheiro',
  rogue: 'Ladino',
  sorcerer: 'Feiticeiro',
  warlock: 'Bruxo',
  wizard: 'Mago',
};

const ABILITY_PT: Record<string, string> = {
  strength: 'Força',
  dexterity: 'Destreza',
  constitution: 'Constituição',
  intelligence: 'Inteligência',
  wisdom: 'Sabedoria',
  charisma: 'Carisma',
  str: 'Força',
  dex: 'Destreza',
  con: 'Constituição',
  int: 'Inteligência',
  wis: 'Sabedoria',
  cha: 'Carisma',
};

const SPEED_PT: Record<string, string> = {
  walk: 'caminhada',
  fly: 'voo',
  swim: 'natação',
  climb: 'escalada',
  burrow: 'escavação',
  hover: 'pairar',
};

function lookup(map: Record<string, string>, value: string | null | undefined): string {
  if (!value) return '';
  return map[value.trim().toLowerCase()] ?? value;
}

export const schoolName = (v: string | null | undefined) => lookup(SCHOOL_PT, v);
export const typeName = (v: string | null | undefined) => lookup(TYPE_PT, v);
export const sizeName = (v: string | null | undefined) => lookup(SIZE_PT, v);
export const alignmentName = (v: string | null | undefined) => lookup(ALIGNMENT_PT, v);
export const abilityName = (v: string | null | undefined) => lookup(ABILITY_PT, v);

export function className(name: string | null | undefined): string {
  if (!name) return '';
  const translated = CLASS_PT[name.trim().toLowerCase()];
  return translated ? `${translated} (${name})` : name;
}

export function spellLevelLabel(level: number | null | undefined): string {
  if (level === null || level === undefined) return 'Nível desconhecido';
  if (level === 0) return 'Truque';
  return `${level}º nível`;
}

export function spellClasses(spell: Spell): string[] {
  return (spell.dnd_class ?? '')
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean);
}

export function isRitual(spell: Spell): boolean {
  return (spell.ritual ?? '').toLowerCase() === 'yes';
}

export function isConcentration(spell: Spell): boolean {
  return (spell.concentration ?? '').toLowerCase() === 'yes';
}

export function abilityModifier(score: number | null | undefined): string {
  if (score === null || score === undefined) return '—';
  const mod = Math.floor((score - 10) / 2);
  return mod >= 0 ? `+${mod}` : String(mod);
}

export function formatSpeed(speed: Record<string, number | boolean> | undefined): string {
  if (!speed) return '—';
  const parts: string[] = [];
  for (const [key, value] of Object.entries(speed)) {
    if (key === 'hover') {
      if (value) parts.push('pairar');
      continue;
    }
    if (typeof value === 'number') parts.push(`${SPEED_PT[key] ?? key} ${value} ft.`);
  }
  return parts.length ? parts.join(', ') : '—';
}

export function challengeLabel(monster: Pick<Monster, 'challenge_rating' | 'cr'>): string {
  if (monster.challenge_rating) return monster.challenge_rating;
  if (monster.cr !== undefined && monster.cr !== null) return String(monster.cr);
  return '—';
}

/** Converte ND textual ("1/4") em número para ordenação. */
export function challengeValue(cr: string | undefined): number {
  if (!cr) return -1;
  if (cr.includes('/')) {
    const [a, b] = cr.split('/').map(Number);
    return b ? a / b : -1;
  }
  const n = Number(cr);
  return Number.isFinite(n) ? n : -1;
}

export function totalPages(count: number, pageSize = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(count / pageSize));
}

export function normalizeText(value: string | null | undefined): string {
  return (value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function filterClasses<T extends { name: string; slug: string }>(classes: T[], term: string): T[] {
  const q = normalizeText(term);
  if (!q) return classes;
  return classes.filter((c) => normalizeText(c.name).includes(q) || normalizeText(className(c.name)).includes(q));
}

/** Remove marcações simples de Markdown para exibir descrições em texto. */
export function plainText(markdown: string | null | undefined): string {
  return (markdown ?? '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/_(.+?)_/g, '$1')
    .replace(/^#+\s*/gm, '')
    .replace(/\r/g, '')
    .trim();
}

export function paragraphs(markdown: string | null | undefined): string[] {
  return plainText(markdown)
    .split(/\n\s*\n|\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export function entryKey(entry: Pick<GrimoireEntry, 'kind' | 'slug'>): string {
  return `${entry.kind}:${entry.slug}`;
}

export function isGrimoireList(value: unknown): value is GrimoireEntry[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item) =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as { slug?: unknown }).slug === 'string' &&
        typeof (item as { name?: unknown }).name === 'string' &&
        ['spell', 'monster', 'class'].includes(String((item as { kind?: unknown }).kind)),
    )
  );
}

export function kindLabel(kind: GrimoireEntry['kind']): string {
  switch (kind) {
    case 'spell':
      return 'Magia';
    case 'monster':
      return 'Monstro';
    default:
      return 'Classe';
  }
}
