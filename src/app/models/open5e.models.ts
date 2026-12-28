export interface Open5ePage<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface Spell {
  slug: string;
  name: string;
  desc: string;
  higher_level?: string;
  range?: string;
  components?: string;
  material?: string;
  ritual?: string;
  duration?: string;
  concentration?: string;
  casting_time?: string;
  level?: string;
  level_int?: number;
  school?: string;
  dnd_class?: string;
  document__title?: string;
}

export interface MonsterAction {
  name: string;
  desc: string;
  attack_bonus?: number;
  damage_dice?: string;
}

export interface Monster {
  slug: string;
  name: string;
  desc?: string;
  size?: string;
  type?: string;
  subtype?: string;
  alignment?: string;
  armor_class?: number;
  armor_desc?: string | null;
  hit_points?: number;
  hit_dice?: string;
  speed?: Record<string, number | boolean>;
  strength?: number;
  dexterity?: number;
  constitution?: number;
  intelligence?: number;
  wisdom?: number;
  charisma?: number;
  skills?: Record<string, number>;
  damage_vulnerabilities?: string;
  damage_resistances?: string;
  damage_immunities?: string;
  condition_immunities?: string;
  senses?: string;
  languages?: string;
  challenge_rating?: string;
  cr?: number;
  actions?: MonsterAction[] | null;
  bonus_actions?: MonsterAction[] | null;
  reactions?: MonsterAction[] | null;
  legendary_actions?: MonsterAction[] | null;
  special_abilities?: MonsterAction[] | null;
  document__title?: string;
}

export interface CharacterClass {
  name: string;
  slug: string;
  desc?: string;
  hit_dice?: string;
  hp_at_1st_level?: string;
  hp_at_higher_levels?: string;
  prof_armor?: string;
  prof_weapons?: string;
  prof_tools?: string;
  prof_saving_throws?: string;
  prof_skills?: string;
  equipment?: string;
  table?: string;
  spellcasting_ability?: string;
  subtypes_name?: string;
  archetypes?: { name: string; slug: string; desc?: string }[];
  document__title?: string;
}

export interface SpellQuery {
  search: string;
  level: string;
  school: string;
  page: number;
}

export interface MonsterQuery {
  search: string;
  cr: string;
  type: string;
  page: number;
}

export interface PageResult<T> {
  count: number;
  hasNext: boolean;
  hasPrevious: boolean;
  results: T[];
}

export type GrimoireKind = 'spell' | 'monster' | 'class';

export interface GrimoireEntry {
  kind: GrimoireKind;
  slug: string;
  name: string;
  detail: string;
}
