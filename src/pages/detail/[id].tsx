import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import styles from '../../styles/PokemonDetail.module.css';

interface Pokemon {
  id: number;
  name: string;
  base_experience: number;
  height: number;
  weight: number;
  abilities: Array<{
    ability: {
      name: string;
      url: string;
    };
    is_hidden: boolean;
    slot: number;
  }>;
  stats: Array<{
    base_stat: number;
    effort: number;
    stat: {
      name: string;
      url: string;
    };
  }>;
  types: Array<{
    slot: number;
    type: {
      name: string;
      url: string;
    };
  }>;
  sprites: {
    front_default: string;
    front_shiny: string;
    back_default: string;
    back_shiny: string;
    other: {
      'official-artwork': {
        front_default: string;
        front_shiny: string;
      };
      home: {
        front_default: string;
      };
    };
    cries: {
      latest: string;
    };
  };
  moves: Array<{
    move: {
      name: string;
      url: string;
    };
    version_group_details: Array<{
      level_learned_at: number;
      move_learn_method: {
        name: string;
        url: string;
      };
      version_group: {
        name: string;
        url: string;
      };
    }>;
  }>;
  species: {
    name: string;
    url: string;
  };
}

interface SpeciesData {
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
  genera: Array<{
    genus: string;
    language: {
      name: string;
      url: string;
    };
  }>;
  habitat?: {
    name: string;
    url: string;
  };
  color?: {
    name: string;
    url: string;
  };
  shape?: {
    name: string;
    url: string;
  };
  generation?: {
    name: string;
    url: string;
  };
  capture_rate: number;
  evolution_chain?: {
    url: string;
  };
  egg_groups: Array<{
    name: string;
    url: string;
  }>;
  gender_rate: number;
}

interface EvolutionNode {
  species_name: string;
  id: string;
  image: string;
  min_level?: number;
  trigger?: string;
  condition?: string;
}

interface AbilityDetail {
  name: string;
  effect: string;
  isHidden: boolean;
  short_effect?: string;
}

interface TypeWeakness {
  name: string;
  multiplier: number;
}

interface MoveDetail {
  name: string;
  level?: number;
  method: string;
  type: string;
}

const getTypeIcon = (type: string) => {
  return `https://raw.githubusercontent.com/duiker101/pokemon-type-svg-icons/master/icons/${type}.svg`;
};

function getTypeColor(type: string): string {
  const colors: Record<string, string> = {
    fire: '#FF6B35',
    water: '#118AB2',
    grass: '#06D6A0',
    electric: '#FFD166',
    psychic: '#EF476F',
    ice: '#90E0EF',
    dragon: '#7209B7',
    dark: '#073B4C',
    fairy: '#FFAFCC',
    normal: '#A8A77A',
    fighting: '#C44536',
    flying: '#A2D2FF',
    poison: '#9B5DE5',
    ground: '#BC6C25',
    rock: '#6D6875',
    bug: '#A7C957',
    ghost: '#5A189A',
    steel: '#B7B7CE'
  };
  return colors[type.toLowerCase()] || '#118AB2';
}

function getPokemonClassification(pokemon: Pokemon, speciesData: SpeciesData | null) {
  const classifications = {
    types: pokemon.types.map((t: { type: { name: string } }) => t.type.name),
    category: speciesData?.genera?.find((g: any) => g.language.name === 'en')?.genus || 'Unknown Pokémon',
    rarity: [] as string[],
    abilities: pokemon.abilities.map((a: any) => ({
      name: a.ability.name,
      isHidden: a.is_hidden
    })),
    gender_rate: speciesData?.gender_rate || -1,
    egg_groups: speciesData?.egg_groups || []
  };

  const legendaryPokemon = new Set([144, 145, 146, 150, 151, 243, 244, 245, 249, 250, 251]);
  const mythicalPokemon = new Set([151, 251, 385, 386, 489, 490]);
  
  if (legendaryPokemon.has(pokemon.id)) classifications.rarity.push('Legendary');
  if (mythicalPokemon.has(pokemon.id)) classifications.rarity.push('Mythical');
  
  if (pokemon.id <= 9 || pokemon.id === 152 || pokemon.id === 155 || pokemon.id === 158) {
    classifications.rarity.push('Starter');
  }

  return classifications;
}

function getFlavorText(speciesData: SpeciesData | null): string {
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

function capitalizeFirstLetter(text?: string): string {
  if (!text) return 'Unknown';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatAbilityName(name: string): string {
  return name.replace(/-/g, ' ').split(' ').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
}

function formatMoveName(name: string): string {
  return name.replace(/-/g, ' ').split(' ').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ');
}

function parseEvolutionChain(chain: any): EvolutionNode[] {
  const result: EvolutionNode[] = [];
  
  const extractEvolutions = (node: any) => {
    const pokeId = node.species.url.split('/').filter(Boolean).pop();
    
    const evolutionData = {
      species_name: node.species.name,
      id: pokeId,
      image: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokeId}.png`,
      min_level: node.evolution_details?.[0]?.min_level,
      trigger: node.evolution_details?.[0]?.trigger?.name,
      condition: ''
    };

    if (node.evolution_details?.[0]) {
      const details = node.evolution_details[0];
      const conditions = [];
      
      if (details.min_level) conditions.push(`Level ${details.min_level}`);
      if (details.item) conditions.push(`Use ${capitalizeFirstLetter(details.item.name.replace('-', ' '))}`);
      if (details.time_of_day) conditions.push(`At ${details.time_of_day}`);
      if (details.min_happiness) conditions.push(`Happiness ${details.min_happiness}+`);
      if (details.known_move) conditions.push(`Knows ${capitalizeFirstLetter(details.known_move.name.replace('-', ' '))}`);
      if (details.min_affection) conditions.push(`Affection ${details.min_affection}+`);
      if (details.relative_physical_stats !== null) {
        const stats = ['Attack = Defense', 'Attack > Defense', 'Attack < Defense'];
        conditions.push(stats[details.relative_physical_stats + 1]);
      }
      
      evolutionData.condition = conditions.join(' + ');
    }
    
    result.push(evolutionData);
    
    if (node.evolves_to && node.evolves_to.length > 0) {
      node.evolves_to.forEach((evo: any) => extractEvolutions(evo));
    }
  };
  
  extractEvolutions(chain);
  return result;
}

function calculateMaxStat(base: number, statName: string): number {
  if (statName === 'hp') {
    return Math.floor(base * 2 + 110 + 100);
  }
  return Math.floor(base * 2 + 5 + 5);
}

function getGenderRatio(genderRate: number): { male: number; female: number; genderless: boolean } {
  if (genderRate === -1) return { male: 0, female: 0, genderless: true };
  const femalePercentage = (genderRate / 8) * 100;
  const malePercentage = 100 - femalePercentage;
  return { male: malePercentage, female: femalePercentage, genderless: false };
}

export default function PokemonDetailPage() {
  const router = useRouter();
  const { id } = router.query;
  
  const [pokemon, setPokemon] = useState<Pokemon | null>(null);
  const [speciesData, setSpeciesData] = useState<SpeciesData | null>(null);
  const [evolutionChain, setEvolutionChain] = useState<EvolutionNode[]>([]);
  const [weaknesses, setWeaknesses] = useState<TypeWeakness[]>([]);
  const [abilityDetails, setAbilityDetails] = useState<AbilityDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [cryAudio, setCryAudio] = useState<HTMLAudioElement | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
 
  const [activeTab, setActiveTab] = useState('overview');
  const [isShiny, setIsShiny] = useState(false);
  const [selectedMoveType, setSelectedMoveType] = useState('level-up');
  const [hoveredType, setHoveredType] = useState<string | null>(null);

  useEffect(() => {
    if (!id || typeof id !== 'string') return;

    const fetchAllData = async () => {
      setLoading(true);
      try {
        const pokemonRes = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
        const pokemonData = await pokemonRes.json();
        setPokemon(pokemonData);

        const speciesRes = await fetch(pokemonData.species.url);
        const speciesData = await speciesRes.json();
        setSpeciesData(speciesData);

        if (pokemonData.sprites.cries?.latest) {
          const audio = new Audio(pokemonData.sprites.cries.latest);
          setCryAudio(audio);
        }

        if (speciesData.evolution_chain?.url) {
          const evoRes = await fetch(speciesData.evolution_chain.url);
          const evoData = await evoRes.json();
          const chain = parseEvolutionChain(evoData.chain);
          setEvolutionChain(chain);
        }

        const typePromises = pokemonData.types.map((t: any) => 
          fetch(t.type.url).then(res => res.json())
        );
        const typeData = await Promise.all(typePromises);
        
        const damageRelations: Record<string, number> = {};
        
        typeData.forEach((type: any) => {
          type.damage_relations.double_damage_from.forEach((weakness: any) => {
            damageRelations[weakness.name] = (damageRelations[weakness.name] || 1) * 2;
          });
          
          type.damage_relations.half_damage_from.forEach((resistance: any) => {
            damageRelations[resistance.name] = (damageRelations[resistance.name] || 1) * 0.5;
          });
          
          type.damage_relations.no_damage_from.forEach((immune: any) => {
            damageRelations[immune.name] = 0;
          });
        });

        const weaknessesArray = Object.entries(damageRelations)
          .filter(([_, multiplier]) => multiplier > 1)
          .map(([name, multiplier]) => ({ name, multiplier }))
          .sort((a, b) => b.multiplier - a.multiplier);
        
        setWeaknesses(weaknessesArray);

        const abilityPromises = pokemonData.abilities.map(async (ability: any) => {
          const abilityRes = await fetch(ability.ability.url);
          const abilityData = await abilityRes.json();
          
          const englishEffect = abilityData.effect_entries?.find(
            (entry: any) => entry.language.name === 'en'
          );
          
          return {
            name: ability.ability.name,
            effect: englishEffect?.effect || "No effect description available.",
            short_effect: englishEffect?.short_effect || "No description available.",
            isHidden: ability.is_hidden
          };
        });
        
        const abilitiesData = await Promise.all(abilityPromises);
        setAbilityDetails(abilitiesData);

      } catch (error) {
        console.error('Error fetching Pokemon data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [id]);

  const playCry = () => {
    if (cryAudio) {
      cryAudio.currentTime = 0;
      cryAudio.play();
      
      const cryButton = document.querySelector(`.${styles.cryButton}`);
      if (cryButton) {
        cryButton.classList.add(styles.cryPlaying);
        setTimeout(() => {
          cryButton.classList.remove(styles.cryPlaying);
        }, 500);
      }
    }
  };

  const categorizeMoves = (moves: any[]): Record<string, MoveDetail[]> => {
    const categorized: Record<string, MoveDetail[]> = {
      'level-up': [],
      'machine': [],
      'egg': [],
      'tutor': [],
      'all': []
    };
    
    moves.forEach(move => {
      if (move.version_group_details) {
        move.version_group_details.forEach((detail: any) => {
          const method = detail.move_learn_method.name;
          const moveDetail: MoveDetail = {
            name: move.move.name,
            level: detail.level_learned_at,
            method: method,
            type: ''
          };
          
          if (method === 'level-up') {
            categorized['level-up'].push(moveDetail);
          } else if (method === 'machine') {
            categorized.machine.push(moveDetail);
          } else if (method === 'egg') {
            categorized.egg.push(moveDetail);
          } else if (method === 'tutor') {
            categorized.tutor.push(moveDetail);
          }
          
          categorized.all.push(moveDetail);
        });
      }
    });
    
    categorized['level-up'].sort((a, b) => (a.level || 0) - (b.level || 0));
    
    return categorized;
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.pokedexLoading}>
          <div className={styles.loadingAnimation}>
            <div className={styles.loadingPokeball}>
              <div className={styles.pokeballTop}></div>
              <div className={styles.pokeballBottom}></div>
              <div className={styles.pokeballButton}></div>
            </div>
            <div className={styles.loadingDots}>
              <span className={styles.dot}></span>
              <span className={styles.dot}></span>
              <span className={styles.dot}></span>
            </div>
          </div>
          <p className={styles.loadingText}>Searching PokéDex...</p>
        </div>
      </div>
    );
  }

  if (!pokemon) {
    return (
      <div className={styles.errorContainer}>
        <div className={styles.errorPokedex}>
          <div className={styles.pokedexScreen}>
            <div className={styles.errorIcon}>!</div>
            <h2>Pokémon not found</h2>
            <p>The Pokémon you're looking for doesn't exist in the PokéDex.</p>
          </div>
          <Link href="/" className={styles.pokedexButton}>
            <span className={styles.buttonIcon}>←</span>
            Return to PokéDex
          </Link>
        </div>
      </div>
    );
  }

  const classification = getPokemonClassification(pokemon, speciesData);
  const mainType = pokemon.types[0].type.name;
  const typeColor = getTypeColor(mainType);
  const flavorText = getFlavorText(speciesData);
  const habitat = speciesData?.habitat?.name || 'Unknown';
  const captureRate = speciesData?.capture_rate || 0;
  const rarityPercentage = Math.round((captureRate / 255) * 100);
  const movesByMethod = categorizeMoves(pokemon.moves || []);
  const totalStats = pokemon.stats.reduce((acc: number, stat: any) => acc + stat.base_stat, 0);
  const genderRatio = getGenderRatio(classification.gender_rate);
  
  const generation = speciesData?.generation?.name 
    ? speciesData.generation.name.replace('generation-', '').toUpperCase()
    : 'Unknown';

  const containerStyle = speciesData?.color?.name 
    ? { 
        backgroundColor: `${getTypeColor(speciesData.color.name)}10`,
        borderColor: typeColor
      }
    : {};

  return (
    <>
      <Head>
        <title>{capitalizeFirstLetter(pokemon.name)} - PokéDex</title>
        <meta name="description" content={`Detailed information about ${pokemon.name}`} />
        <link rel="icon" href="/pokedex-icon.png" />
      </Head>

      <div className={styles.pokedexContainer} style={containerStyle}>
        <header className={styles.pokedexHeader}>
          <div className={styles.pokedexHeaderContent}>
            <Link href="/" className={styles.pokedexBackButton}>
              <span className={styles.buttonIcon}>←</span>
              <span className={styles.pokedexText}>POKÉDEX</span>
            </Link>
            <div className={styles.pokedexHeaderInfo}>
              <div className={styles.pokedexTitle}>
                <div className={styles.pokedexNumberBadge}>
                  <span className={styles.pokemonNumber}>#{pokemon.id.toString().padStart(3, '0')}</span>
                </div>
                <h1 className={styles.pokemonName}>
                  {capitalizeFirstLetter(pokemon.name)}
                </h1>
              </div>
              <div className={styles.pokedexCategory}>
                <span className={styles.categoryIcon}>⚡</span>
                {classification.category}
              </div>
            </div>
            <div className={styles.headerActions}>
              {cryAudio && (
                <button 
                  className={styles.cryButton}
                  onClick={playCry}
                  title="Play Pokémon Cry"
                >
                  <span className={styles.cryIcon}>▶</span>
                  Play Cry
                </button>
              )}
            </div>
          </div>
        </header>

        <main className={styles.pokedexMain}>
          <aside className={styles.pokedexLeftPanel}>
            <div className={styles.pokedexScreen}>
              <div className={styles.screenHeader}>
                <span className={styles.screenLabel}>POKÉMON VIEWER</span>
                <div className={styles.screenControls}>
                  <button 
                    className={`${styles.viewToggle} ${!isShiny ? styles.active : ''}`}
                    onClick={() => setIsShiny(false)}
                  >
                    Normal
                  </button>
                  <button 
                    className={`${styles.viewToggle} ${isShiny ? styles.active : ''}`}
                    onClick={() => setIsShiny(true)}
                  >
                    Shiny
                  </button>
                </div>
              </div>
              <div className={styles.pokemonDisplay}>
                <div className={styles.imageContainer}>
                  <div className={styles.imageWrapper}>
                    <img 
                      src={isShiny 
                        ? pokemon.sprites.other["official-artwork"].front_shiny 
                        : pokemon.sprites.other["official-artwork"].front_default} 
                      alt={pokemon.name}
                      className={`${styles.pokemonImage} ${imageLoaded ? styles.loaded : ''}`}
                      onLoad={handleImageLoad}
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/pokemon-placeholder.png';
                      }}
                    />
                    <div className={`${styles.imageGlow} ${isShiny ? styles.shinyGlow : ''}`}></div>
                    <div className={styles.imageShadow}></div>
                  </div>
                  
                  {cryAudio && (
                    <button 
                      className={styles.imageCryButton}
                      onClick={playCry}
                      title="Play Pokémon Cry"
                    >
                      <span className={styles.cryIcon}>▶</span>
                    </button>
                  )}
                </div>
                
                <div className={styles.visualInfo}>
                  <div className={styles.infoCard}>
                    <div className={styles.infoLabel}>Color</div>
                    <div className={styles.infoValue} style={{ color: getTypeColor(speciesData?.color?.name || mainType) }}>
                      {capitalizeFirstLetter(speciesData?.color?.name)}
                    </div>
                  </div>
                  <div className={styles.infoCard}>
                    <div className={styles.infoLabel}>Shape</div>
                    <div className={styles.infoValue}>
                      {capitalizeFirstLetter(speciesData?.shape?.name)}
                    </div>
                  </div>
                  <div className={styles.infoCard}>
                    <div className={styles.infoLabel}>Generation</div>
                    <div className={styles.infoValue}>
                      {generation}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className={styles.statsPanel}>
              <div className={styles.panelHeader}>
                <h3 className={styles.panelTitle}>QUICK STATS</h3>
              </div>
              <div className={styles.statsGrid}>
                {[
                  { label: 'HEIGHT', value: `${(pokemon.height / 10).toFixed(1)} m`, icon: '📏' },
                  { label: 'WEIGHT', value: `${(pokemon.weight / 10).toFixed(1)} kg`, icon: '⚖️' },
                  { label: 'BASE XP', value: pokemon.base_experience || '—', icon: '🎯' },
                  { label: 'HABITAT', value: capitalizeFirstLetter(habitat), icon: '🌿' }
                ].map((stat, index) => (
                  <div 
                    key={stat.label} 
                    className={styles.statItem}
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className={styles.statIcon}>{stat.icon}</div>
                    <div className={styles.statContent}>
                      <div className={styles.statLabel}>{stat.label}</div>
                      <div className={styles.statValue}>{stat.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.typePanel}>
              <div className={styles.panelHeader}>
                <h3 className={styles.panelTitle}>TYPES</h3>
              </div>
              <div className={styles.typesContainer}>
                {pokemon.types.map((type: any, index) => (
                  <div 
                    key={type.type.name} 
                    className={styles.typeBadge}
                    style={{ 
                      backgroundColor: getTypeColor(type.type.name),
                      animationDelay: `${index * 100}ms`,
                      transform: hoveredType === type.type.name ? 'scale(1.05)' : 'scale(1)'
                    }}
                    onMouseEnter={() => setHoveredType(type.type.name)}
                    onMouseLeave={() => setHoveredType(null)}
                  >
                    <div className={styles.typeBadgeContent}>
                      <img 
                        src={getTypeIcon(type.type.name)} 
                        alt={type.type.name} 
                        className={styles.typeIcon} 
                      />
                      <span className={styles.typeText}>{type.type.name.toUpperCase()}</span>
                      <span className={styles.typeSlot}>Slot {type.slot}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {weaknesses.length > 0 && (
              <div className={styles.weaknessPanel}>
                <div className={styles.panelHeader}>
                  <h3 className={styles.panelTitle}>WEAKNESSES</h3>
                </div>
                <div className={styles.weaknessesGrid}>
                  {weaknesses.map((weakness: TypeWeakness, index) => (
                    <div 
                      key={weakness.name} 
                      className={styles.weaknessBadge}
                      style={{ 
                        backgroundColor: getTypeColor(weakness.name),
                        animationDelay: `${index * 100}ms`
                      }}
                    >
                      <div className={styles.weaknessContent}>
                        <span className={styles.weaknessIcon}></span>
                        <span className={styles.weaknessName}>{weakness.name.toUpperCase()}</span>
                        <span className={styles.weaknessMultiplier}>×{weakness.multiplier}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>

          <div className={styles.pokedexRightPanel}>
            <div className={styles.pokedexTabs}>
              <div className={styles.tabNav}>
                {['overview', 'evolution-moves'].map((tab, index) => (
                  <button
                    key={tab}
                    className={`${styles.tabButton} ${activeTab === tab ? styles.tabActive : ''}`}
                    onClick={() => setActiveTab(tab)}
                    style={{
                      animationDelay: `${index * 100}ms`
                    }}
                  >
                    <span className={styles.tabText}>
                      {tab === 'overview' && 'OVERVIEW'}
                      {tab === 'evolution-moves' && 'EVOLUTION & MOVES'}
                    </span>
                    {activeTab === tab && (
                      <div className={styles.tabIndicator} style={{ backgroundColor: typeColor }}></div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.pokedexContent}>
              {activeTab === 'overview' && (
                <div className={styles.tabContent}>
                  <div className={styles.compactStatsScreen}>
                    <div className={styles.compactStatsHeader}>
                      <h3 className={styles.compactStatsTitle}>BASE STATS</h3>
                      <div className={styles.compactStatsSubtitle}>Total: {totalStats}</div>
                    </div>
                    <div className={styles.compactStatsContainer}>
                      {pokemon.stats.map((stat: any, index) => {
                        const percentage = (stat.base_stat / 255) * 100;
                        const statName = stat.stat.name.replace('-', ' ').toUpperCase();
                        
                        return (
                          <div 
                            key={stat.stat.name} 
                            className={styles.compactStatItem}
                            style={{ animationDelay: `${index * 50}ms` }}
                          >
                            <div className={styles.compactStatInfo}>
                              <span className={styles.compactStatName}>{statName}</span>
                              <span className={styles.compactStatValue}>{stat.base_stat}</span>
                            </div>
                            <div className={styles.compactStatBar}>
                              <div 
                                className={styles.compactStatFill} 
                                data-stat={stat.stat.name}
                                style={{ 
                                  width: `${percentage}%`
                                }}
                              >
                                <div className={styles.statSparkle}></div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className={styles.descriptionCard}>
                    <div className={styles.cardHeader}>
                      <h3 className={styles.cardTitle}>POKÉDEX ENTRY</h3>
                    </div>
                    <div className={styles.descriptionContent}>
                      <div className={styles.quoteContainer}>
                        <div className={styles.quoteMark}>"</div>
                        <p className={styles.flavorText}>{flavorText}</p>
                        <div className={styles.quoteMark}>"</div>
                      </div>
                    </div>
                  </div>

                  <div className={styles.biologyData}>
                    <div className={styles.biologySection}>
                      <div className={styles.sectionHeader}>
                        <h4 className={styles.sectionTitle}>Gender Ratio</h4>
                        <div className={styles.sectionIcon}>⚤</div>
                      </div>
                      <div className={styles.genderRatio}>
                        {genderRatio.genderless ? (
                          <div className={styles.genderlessCard}>
                            <span className={styles.genderless}>Genderless</span>
                          </div>
                        ) : (
                          <div className={styles.genderVisualization}>
                            <div className={styles.genderBar}>
                              <div 
                                className={styles.genderMale}
                                style={{ width: `${genderRatio.male}%` }}
                                title={`Male: ${genderRatio.male.toFixed(1)}%`}
                              >
                                <span className={styles.genderLabel}>{genderRatio.male.toFixed(1)}%</span>
                              </div>
                              <div 
                                className={styles.genderFemale}
                                style={{ width: `${genderRatio.female}%` }}
                                title={`Female: ${genderRatio.female.toFixed(1)}%`}
                              >
                                <span className={styles.genderLabel}>{genderRatio.female.toFixed(1)}%</span>
                              </div>
                            </div>
                            <div className={styles.genderLegend}>
                              <span className={styles.legendMale}>♂ Male</span>
                              <span className={styles.legendFemale}>♀ Female</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className={styles.biologySection}>
                      <div className={styles.sectionHeader}>
                        <h4 className={styles.sectionTitle}>Egg Groups</h4>
                        <div className={styles.sectionIcon}>🥚</div>
                      </div>
                      <div className={styles.eggGroups}>
                        {classification.egg_groups.length > 0 ? (
                          classification.egg_groups.map((group: any, index) => (
                            <span 
                              key={group.name} 
                              className={styles.eggGroup}
                              style={{ animationDelay: `${index * 100}ms` }}
                            >
                              {capitalizeFirstLetter(group.name)}
                            </span>
                          ))
                        ) : (
                          <span className={styles.noData}>No Egg Groups</span>
                        )}
                      </div>
                    </div>

                    <div className={styles.biologySection}>
                      <div className={styles.sectionHeader}>
                        <h4 className={styles.sectionTitle}>Catch Rate</h4>
                        <div className={styles.sectionIcon}>🎣</div>
                      </div>
                      <div className={styles.captureInfo}>
                        <div className={styles.captureStats}>
                          <div className={styles.captureValue}>
                            <span className={styles.captureNumber}>{captureRate}</span>
                            <span className={styles.capturePercentage}>{rarityPercentage}%</span>
                          </div>
                          <div className={styles.captureDifficulty}>
                            {rarityPercentage > 75 ? 'Very Common' : 
                             rarityPercentage > 50 ? 'Common' : 
                             rarityPercentage > 25 ? 'Uncommon' : 'Rare'}
                          </div>
                        </div>
                        <div className={styles.captureBar}>
                          <div 
                            className={styles.captureFill} 
                            style={{ 
                              width: `${rarityPercentage}%`,
                              backgroundColor: typeColor
                            }}
                          >
                            <div className={styles.captureProgress}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className={styles.abilitiesCard}>
                    <div className={styles.cardHeader}>
                      <h3 className={styles.cardTitle}>ABILITIES</h3>
                    </div>
                    <div className={styles.abilitiesList}>
                      {abilityDetails.map((ability: AbilityDetail, index) => (
                        <div 
                          key={ability.name} 
                          className={`${styles.abilityItem} ${ability.isHidden ? styles.hiddenAbility : ''}`}
                          style={{ animationDelay: `${index * 100}ms` }}
                        >
                          <div className={styles.abilityHeader}>
                            <div className={styles.abilityTitle}>
                              <h4 className={styles.abilityName}>{formatAbilityName(ability.name)}</h4>
                              <div className={styles.abilityType}>
                                {ability.isHidden ? (
                                  <span className={styles.hiddenTag}>Hidden Ability</span>
                                ) : (
                                  <span className={styles.standardTag}>Standard</span>
                                )}
                              </div>
                            </div>
                          </div>
                          <p className={styles.abilityDescription}>
                            {ability.short_effect || ability.effect}
                          </p>
                          <div className={styles.abilityEffect}>
                            <span className={styles.effectLabel}>Effect:</span>
                            <span className={styles.effectText}>{ability.effect}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'evolution-moves' && (
                <div className={styles.tabContent}>
                  <div className={styles.evolutionMovesContainer}>
                    <div className={styles.evolutionScreen}>
                      <div className={styles.evolutionHeader}>
                        <h3 className={styles.evolutionTitle}>EVOLUTION CHAIN</h3>
                        {evolutionChain.length > 0 && (
                          <div className={styles.evolutionCount}>
                            {evolutionChain.length} Stages
                          </div>
                        )}
                      </div>
                      <div className={styles.evolutionContent}>
                        {evolutionChain.length > 0 ? (
                          <div className={styles.evolutionChain}>
                            <div className={styles.evolutionRow}>
                              {evolutionChain.map((node: EvolutionNode, index) => (
                                <div key={node.id} className={styles.evolutionStage}>
                                  <div 
                                    className={styles.evolutionCard}
                                    style={{ animationDelay: `${index * 200}ms` }}
                                  >
                                    <div className={styles.evolutionImage}>
                                      <div className={styles.imageFrame}>
                                        <img 
                                          src={node.image} 
                                          alt={node.species_name} 
                                          className={styles.evolutionPokemonImage}
                                        />
                                        <div className={styles.imageHoverEffect}></div>
                                      </div>
                                      <div className={styles.evolutionGlow}></div>
                                    </div>
                                    <div className={styles.evolutionInfo}>
                                      <div className={styles.evolutionName}>
                                        {capitalizeFirstLetter(node.species_name)}
                                      </div>
                                      <div className={styles.evolutionNumber}>
                                        #{node.id.padStart(3, '0')}
                                      </div>
                                      {node.condition && (
                                        <div className={styles.evolutionCondition}>
                                          <span className={styles.conditionIcon}>⚡</span>
                                          {node.condition}
                                        </div>
                                      )}
                                      {node.min_level && (
                                        <div className={styles.evolutionLevel}>
                                          <span className={styles.levelIcon}>🌀</span>
                                          Level {node.min_level}
                                        </div>
                                      )}
                                    </div>
                                    {index < evolutionChain.length - 1 && (
                                      <div className={styles.evolutionArrow}>
                                        <div className={styles.arrowLine}></div>
                                        <div className={styles.arrowHead}>→</div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className={styles.noEvolution}>
                            <div className={styles.noEvolutionIcon}>○</div>
                            <h4 className={styles.noEvolutionTitle}>NO EVOLUTION</h4>
                            <p className={styles.noEvolutionText}>This Pokémon does not evolve</p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className={styles.movesScreen}>
                      <div className={styles.movesHeader}>
                        <h3 className={styles.movesTitle}>MOVESET</h3>
                        <div className={styles.movesCount}>
                          {movesByMethod[selectedMoveType]?.length || 0} moves
                        </div>
                      </div>
                      <div className={styles.movesContent}>
                        <div className={styles.moveFilters}>
                          {[
                            { key: 'level-up', label: 'LEVEL UP', icon: '' },
                            { key: 'machine', label: 'TM/HM', icon: '' },
                            { key: 'egg', label: 'EGG MOVES', icon: '' },
                            { key: 'tutor', label: 'TUTOR', icon: '' }
                          ].map((method) => (
                            <button
                              key={method.key}
                              className={`${styles.moveFilterButton} ${selectedMoveType === method.key ? styles.filterActive : ''}`}
                              onClick={() => setSelectedMoveType(method.key)}
                              style={{
                                borderColor: selectedMoveType === method.key ? typeColor : '#e0e0e0'
                              }}
                            >
                              <span className={styles.filterIcon}>{method.icon}</span>
                              <span className={styles.filterText}>{method.label}</span>
                              <span className={styles.filterCount}>
                                ({movesByMethod[method.key]?.length || 0})
                              </span>
                            </button>
                          ))}
                        </div>
                        
                        <div className={styles.movesList}>
                          {(movesByMethod[selectedMoveType] || []).slice(0, 30).map((move: any, index: number) => (
                            <div 
                              key={`${move.name}-${index}`} 
                              className={styles.moveItem}
                              style={{ animationDelay: `${index * 30}ms` }}
                            >
                              <div className={styles.moveNumber}>
                                {String(index + 1).padStart(2, '0')}
                              </div>
                              <div className={styles.moveContent}>
                                <div className={styles.moveName}>
                                  {formatMoveName(move.name)}
                                </div>
                                {selectedMoveType === 'level-up' && move.level && (
                                  <div className={styles.moveLevel}>
                                    <span className={styles.levelIcon}></span>
                                    LV. {move.level}
                                  </div>
                                )}
                              </div>
                              <div className={styles.moveMethod}>
                                <span className={styles.methodIcon}>
                                  {selectedMoveType === 'level-up' && '🔺'}
                                  {selectedMoveType === 'machine' && '🛠️'}
                                  {selectedMoveType === 'egg' && '🥚'}
                                  {selectedMoveType === 'tutor' && '🧠'}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                        
                        <div className={styles.movesSummary}>
                          <div className={styles.movesTotal}>
                            <div className={styles.totalIcon}>⚔️</div>
                            <div className={styles.totalContent}>
                              <span className={styles.totalLabel}>TOTAL MOVES</span>
                              <span className={styles.totalValue}>{pokemon.moves?.length || 0}</span>
                            </div>
                          </div>
                          <div className={styles.movesLegend}>
                            <span className={styles.legendItem}>
                              <span className={styles.legendIcon}>⭐</span> Level Up
                            </span>
                            <span className={styles.legendItem}>
                              <span className={styles.legendIcon}>🛠️</span> TM/HM
                            </span>
                            <span className={styles.legendItem}>
                              <span className={styles.legendIcon}>🥚</span> Egg Move
                            </span>
                            <span className={styles.legendItem}>
                              <span className={styles.legendIcon}>🧠</span> Tutor
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}