import { Pokemon, PokemonSpecies } from '@/types';;

// Data klasifikasi khusus
const legendaryPokemon = new Set([144, 145, 146, 150, 151, 243, 244, 245, 249, 250, 251, 377, 378, 379, 380, 381, 382, 383, 384, 480, 481, 482, 483, 484, 485, 486, 487, 488, 489, 490, 491, 492, 493]);
const mythicalPokemon = new Set([151, 251, 385, 386, 488, 489, 490, 491, 492, 493, 494, 647, 648, 649, 719, 720, 721, 785, 786, 787, 788, 789, 790, 791, 792, 800, 801, 802]);
const starterPokemon = new Set([1, 4, 7, 152, 155, 158, 252, 255, 258, 387, 390, 393, 495, 498, 501, 650, 653, 656]);
const fossilPokemon = new Set([138, 139, 140, 141, 142, 345, 346, 347, 348, 408, 409, 410, 411, 564, 565, 566, 567, 696, 697, 698, 699]);

const speciesCategories: {[key: number]: string} = {
  1: 'Seed Pokémon',
  4: 'Lizard Pokémon',
  7: 'Tiny Turtle Pokémon',
  25: 'Mouse Pokémon',
  133: 'Evolution Pokémon',
  150: 'Genetic Pokémon',
  151: 'New Species Pokémon',
  382: 'Continental Pokémon',
  383: 'Continent Pokémon',
  384: 'Sky High Pokémon',
  483: 'Temporal Pokémon',
  484: 'Spatial Pokémon',
  487: 'Renegade Pokémon',
};

interface TypeColors {
  [key: string]: string;
  fire: string;
  water: string;
  grass: string;
  electric: string;
  psychic: string;
  poison: string;
  flying: string;
  bug: string;
  normal: string;
  ice: string;
  fighting: string;
  ground: string;
  rock: string;
  ghost: string;
  dragon: string;
  dark: string;
  steel: string;
  fairy: string;
}

export function getPokemonClassification(pokemon: Pokemon, speciesData?: PokemonSpecies) {
  const classifications = {
    types: pokemon.types.map(t => t.type.name),
    category: speciesData?.genera?.find((g: any) => g.language.name === 'en')?.genus || 'Unknown Pokémon',
    rarity: [] as string[],
    abilities: pokemon.abilities.map(a => ({
      name: a.ability.name,
      isHidden: a.is_hidden
    }))
  };

  // Tambahkan klasifikasi kelangkaan
  if (legendaryPokemon.has(pokemon.id)) classifications.rarity.push('Legendaris');
  if (mythicalPokemon.has(pokemon.id)) classifications.rarity.push('Mitos');
  if (starterPokemon.has(pokemon.id)) classifications.rarity.push('Starter');
  if (fossilPokemon.has(pokemon.id)) classifications.rarity.push('Fosil');
  
  // Deteksi Ultra Beast
  if (pokemon.name.includes('-') || pokemon.name.includes('nihilego') || pokemon.name.includes('buzzwole')) {
    classifications.rarity.push('Ultra Beast');
  }

  return classifications;
}

export function getTypeColor(type: string): string {
  const colors: TypeColors = {
    fire: '#F08030',
    water: '#6890F0',
    grass: '#78C850',
    electric: '#F8D030',
    psychic: '#F85888',
    poison: '#A040A0',
    flying: '#A890F0',
    bug: '#A8B820',
    normal: '#A8A878',
    ice: '#98D8D8',
    fighting: '#C03028',
    ground: '#E0C068',
    rock: '#B8A038',
    ghost: '#705898',
    dragon: '#7038F8',
    dark: '#705848',
    steel: '#B8B8D0',
    fairy: '#EE99AC'
  };
  return colors[type.toLowerCase() as keyof TypeColors] || '#68A090';
}

export function getTypeIconUrl(typeName: string): string {
  return `https://raw.githubusercontent.com/duiker101/pokemon-type-svg-icons/master/icons/${typeName}.svg`;
}

export function getTypeTextColor(type: string): string {
  return getTypeColor(type);
}

export function getFlavorText(speciesData?: PokemonSpecies): string {
  if (!speciesData?.flavor_text_entries) return 'No description available.';
  
  const englishEntry = speciesData.flavor_text_entries.find(
    (entry: any) => entry.language.name === 'en'
  );
  
  if (englishEntry) {
    return englishEntry.flavor_text.replace(/\f/g, ' ').replace(/\n/g, ' ');
  }
  
  const firstEntry = speciesData.flavor_text_entries[0];
  return firstEntry ? firstEntry.flavor_text.replace(/\f/g, ' ') : 'No description available.';
}

export function capitalizeFirstLetter(text: string): string {
  if (!text) return 'Unknown';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatAbilityName(name: string): string {
  return name.replace(/-/g, ' ').split(' ').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
}

export function formatMoveName(name: string): string {
  return name.replace(/-/g, ' ').split(' ').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
}

export function getRarityIcon(rarity: string): string {
  const icons: Record<string, string> = {
    'Legendaris': '👑',
    'Mitos': '🌟',
    'Starter': '🌱',
    'Fosil': '🦴',
    'Ultra Beast': '👽'
  };
  return icons[rarity] || '📊';
}