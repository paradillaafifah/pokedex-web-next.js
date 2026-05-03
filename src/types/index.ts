export interface Pokemon {
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;
  sprites: {
    back_default: string;
    front_default: string;
    other: {
      "official-artwork": { 
        front_default: string;
        front_shiny?: string;
      };
      dream_world?: {
        front_default: string;
      };
      home?: {
        front_default: string;
      };
    };
  };
  types: Array<{
    slot: number;
    type: {
      name: string;
      url: string;
    };
  }>;
  abilities: Array<{
    ability: {
      name: string;
      url: string;
    };
    is_hidden: boolean;
    slot: number;
  }>;
  held_items?: Array<{
    item: {
      name: string;
      url: string;
    };
    version_details?: Array<{
      rarity: number;
      version: {
        name: string;
        url: string;
      };
    }>;
  }>;
  stats?: Array<{
    base_stat: number;
    effort: number;
    stat: {
      name: string;
      url: string;
    };
  }>;
  species?: {
    name: string;
    url: string;
  };
  order?: number;
  is_default?: boolean;
  moves?: Array<{
    move: {
      name: string;
      url: string;
    };
  }>;
}

// Tambahan interface untuk Species Data (klasifikasi)
export interface PokemonSpecies {
  id: number;
  name: string;
  order: number;
  gender_rate: number;
  capture_rate: number;
  base_happiness: number;
  is_baby: boolean;
  is_legendary: boolean;
  is_mythical: boolean;
  hatch_counter: number;
  has_gender_differences: boolean;
  forms_switchable: boolean;
  growth_rate: {
    name: string;
    url: string;
  };
  pokedex_numbers: Array<{
    entry_number: number;
    pokedex: {
      name: string;
      url: string;
    };
  }>;
  egg_groups: Array<{
    name: string;
    url: string;
  }>;
  color: {
    name: string;
    url: string;
  };
  shape: {
    name: string;
    url: string;
  };
  evolves_from_species?: {
    name: string;
    url: string;
  };
  evolution_chain: {
    url: string;
  };
  habitat?: {
    name: string;
    url: string;
  };
  generation: {
    name: string;
    url: string;
  };
  names: Array<{
    name: string;
    language: {
      name: string;
      url: string;
    };
  }>;
  pal_park_encounters?: Array<{
    base_score: number;
    rate: number;
    area: {
      name: string;
      url: string;
    };
  }>;
  flavor_text_entries: Array<{
    flavor_text: string;
    language: {
      name: string;
      url: string;
    };
    version: {
      name: string;
      url: string;
    };
  }>;
  form_descriptions: Array<{
    description: string;
    language: {
      name: string;
      url: string;
    };
  }>;
  genera: Array<{
    genus: string;
    language: {
      name: string;
      url: string;
    };
  }>;
  varieties: Array<{
    is_default: boolean;
    pokemon: {
      name: string;
      url: string;
    };
  }>;
}

// Interface untuk Klasifikasi Pokemon
export interface PokemonClassification {
  id: number;
  name: string;
  types: string[];
  category: string;
  rarity: string[];
  abilities: Array<{
    name: string;
    isHidden: boolean;
    description?: string;
  }>;
  generation: string;
  habitat?: string;
  eggGroups: string[];
  baseStats?: {
    hp: number;
    attack: number;
    defense: number;
    specialAttack: number;
    specialDefense: number;
    speed: number;
  };
  isLegendary: boolean;
  isMythical: boolean;
  isBaby: boolean;
  isStarter?: boolean;
  isFossil?: boolean;
  isUltraBeast?: boolean;
  isParadox?: boolean;
}

// Interface untuk Rarity Classification
export interface RarityClassification {
  isLegendary: boolean;
  isMythical: boolean;
  isUltraBeast: boolean;
  isParadox: boolean;
  isStarter: boolean;
  isFossil: boolean;
  rarityTier: 'Common' | 'Uncommon' | 'Rare' | 'Legendary' | 'Mythical';
}

// Interface untuk Elemental Type
export interface ElementalType {
  name: string;
  color: string;
  iconUrl: string;
  weaknesses: string[];
  resistances: string[];
  immunities: string[];
  effectiveness: { [type: string]: number };
}

// Interface untuk Species Category
export interface SpeciesCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  examples: string[];
}

// Constants untuk tipe-tipe Pokemon
export const POKEMON_TYPES = [
  'normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting', 
  'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 
  'dragon', 'dark', 'steel', 'fairy'
] as const;

export type PokemonType = typeof POKEMON_TYPES[number];

// Constants untuk rarity tiers
export const RARITY_TIERS = {
  COMMON: 'Common',
  UNCOMMON: 'Uncommon', 
  RARE: 'Rare',
  LEGENDARY: 'Legendary',
  MYTHICAL: 'Mythical',
  ULTRA_BEAST: 'Ultra Beast',
  PARADOX: 'Paradox',
  STARTER: 'Starter',
  FOSSIL: 'Fossil'
} as const;

// Helper functions untuk classification
export function isStarterPokemon(id: number): boolean {
  const starterIds = [1, 4, 7, 152, 155, 158, 252, 255, 258, 387, 390, 393, 495, 498, 501];
  return starterIds.includes(id);
}

export function isFossilPokemon(id: number): boolean {
  const fossilIds = [138, 139, 140, 141, 142, 345, 346, 347, 348, 408, 409, 410, 411, 564, 565, 566, 567, 696, 697, 698, 699];
  return fossilIds.includes(id);
}

export function isLegendaryPokemon(id: number): boolean {
  const legendaryIds = [
    144, 145, 146, 150, 151, // Gen 1
    243, 244, 245, 249, 250, 251, // Gen 2
    377, 378, 379, 380, 381, 382, 383, 384, 385, 386, // Gen 3
    480, 481, 482, 483, 484, 485, 486, 487, 488, 489, 490, 491, 492, 493, // Gen 4
    494, 638, 639, 640, 641, 642, 643, 644, 645, 646, 647, 648, 649, // Gen 5
    716, 717, 718, 719, 720, 721, // Gen 6
    773, 785, 786, 787, 788, 789, 790, 791, 792, 793, 794, 795, 796, 797, 798, 799, 800, // Gen 7
    888, 889, 890, 891, 892, 893, 894, 895, 896, 897, 898 // Gen 8
  ];
  return legendaryIds.includes(id);
}

export function isMythicalPokemon(id: number): boolean {
  const mythicalIds = [151, 251, 385, 386, 489, 490, 491, 492, 493, 494, 648, 649, 719, 720, 721, 801, 802, 807, 808, 809];
  return mythicalIds.includes(id);
}

export function isUltraBeast(id: number): boolean {
  const ultraBeastIds = [793, 794, 795, 796, 797, 798, 799, 803, 804, 805, 806];
  return ultraBeastIds.includes(id);
}

export function getTypeColor(typeName: PokemonType): string {
  const typeColors: Record<PokemonType, string> = {
    normal: '#A8A878',
    fire: '#F08030',
    water: '#6890F0',
    grass: '#78C850',
    electric: '#F8D030',
    ice: '#98D8D8',
    fighting: '#C03028',
    poison: '#A040A0',
    ground: '#E0C068',
    flying: '#A890F0',
    psychic: '#F85888',
    bug: '#A8B820',
    rock: '#B8A038',
    ghost: '#705898',
    dragon: '#7038F8',
    dark: '#705848',
    steel: '#B8B8D0',
    fairy: '#EE99AC'
  };
  return typeColors[typeName] || '#68A090';
}

export function getTypeIconUrl(typeName: string): string {
  return `https://raw.githubusercontent.com/duiker101/pokemon-type-svg-icons/master/icons/${typeName}.svg`;
}