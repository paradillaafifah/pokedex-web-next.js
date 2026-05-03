import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import Head from 'next/head';

// Type definitions
interface PokemonType {
  name: string;
  url: string;
}

interface PokemonAbility {
  ability: {
    name: string;
    url: string;
  };
  is_hidden: boolean;
  slot: number;
}

interface PokemonStat {
  base_stat: number;
  effort: number;
  stat: {
    name: string;
    url: string;
  };
}

interface PokemonSprites {
  front_default: string;
  front_shiny: string;
  back_default: string;
  back_shiny: string;
  other: {
    'official-artwork': {
      front_default: string;
      front_shiny: string;
    };
  };
}

interface Pokemon {
  id: number;
  name: string;
  base_experience: number;
  height: number;
  weight: number;
  abilities: PokemonAbility[];
  stats: PokemonStat[];
  types: Array<{
    slot: number;
    type: {
      name: string;
      url: string;
    };
  }>;
  sprites: PokemonSprites;
  moves: any[];
  species: {
    name: string;
    url: string;
  };
}

const playFlipSound = () => {
  if (typeof window !== 'undefined') {
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2571/2571-preview.mp3');
    audio.volume = 0.2;
    audio.play().catch(() => {});
  }
};

// Data klasifikasi khusus
const legendaryPokemon = new Set([144, 145, 146, 150, 151, 243, 244, 245, 249, 250, 251, 377, 378, 379, 380, 381, 382, 383, 384, 480, 481, 482, 483, 484, 485, 486, 487, 488, 489, 490, 491, 492, 493]);
const mythicalPokemon = new Set([151, 251, 385, 386, 488, 489, 490, 491, 492, 493, 494, 647, 648, 649, 719, 720, 721, 785, 786, 787, 788, 789, 790, 791, 792, 800, 801, 802]);
const starterPokemon = new Set([1, 4, 7, 152, 155, 158, 252, 255, 258, 387, 390, 393, 495, 498, 501, 650, 653, 656]);
const fossilPokemon = new Set([138, 139, 140, 141, 142, 345, 346, 347, 348, 408, 409, 410, 411, 564, 565, 566, 567, 696, 697, 698, 699]);

const getTypeIcon = (type: string) => {
  return `https://raw.githubusercontent.com/duiker101/pokemon-type-svg-icons/master/icons/${type}.svg`;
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

function getTypeColor(type: string): string {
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

// Pagination component
interface PaginationProps {
  currentPage: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
}

const Pagination = ({ currentPage, totalItems, itemsPerPage, onPageChange }: PaginationProps) => {
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  if (totalPages <= 1) return null;

  // Hitung halaman yang akan ditampilkan
  const maxVisiblePages = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

  // Adjust jika kita di dekat akhir
  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }

  const pages = [];
  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  return (
    <div className="pagination">
      <div className="pagination-container">
        <div className="pagination-navigation">
          <button 
            className="pagination-btn first"
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
          >
            ⏮ First
          </button>
          
          <button 
            className="pagination-btn prev"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            ◀ Prev
          </button>
        </div>
        
        <div className="pagination-numbers">
          {startPage > 1 && (
            <>
              <button 
                className={`pagination-btn ${1 === currentPage ? 'active' : ''}`}
                onClick={() => onPageChange(1)}
              >
                1
              </button>
              {startPage > 2 && <span className="pagination-dots">...</span>}
            </>
          )}
          
          {pages.map(page => (
            <button
              key={page}
              className={`pagination-btn ${page === currentPage ? 'active' : ''}`}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          ))}
          
          {endPage < totalPages && (
            <>
              {endPage < totalPages - 1 && <span className="pagination-dots">...</span>}
              <button 
                className={`pagination-btn ${totalPages === currentPage ? 'active' : ''}`}
                onClick={() => onPageChange(totalPages)}
              >
                {totalPages}
              </button>
            </>
          )}
        </div>
        
        <div className="pagination-navigation">
          <button 
            className="pagination-btn next"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next ▶
          </button>
          
          <button 
            className="pagination-btn last"
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages}
          >
            Last ⏭
          </button>
        </div>
      </div>
      
      <div className="page-range-info">
        Menampilkan halaman {startPage} - {endPage} dari {totalPages}
      </div>
    </div>
  );
};

export default function Home() {
  const [allPokemon, setAllPokemon] = useState<Pokemon[]>([]);
  const [filteredPokemon, setFilteredPokemon] = useState<Pokemon[]>([]);
  const [displayedPokemon, setDisplayedPokemon] = useState<Pokemon[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [flippedCards, setFlippedCards] = useState<Set<number>>(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const appContainerRef = useRef<HTMLDivElement>(null);

  const fetchAllPokemon = async () => {
    setLoading(true);
    const promises = [];
    
    for (let i = 1; i <= 1025; i++) { 
      promises.push(
        fetch(`https://pokeapi.co/api/v2/pokemon/${i}`).then(res => res.json())
      );
    }
    
    try {
      const pokemonData = await Promise.all(promises);
      setAllPokemon(pokemonData);
      setFilteredPokemon(pokemonData);
      updateDisplayedPokemon(pokemonData, 1);
    } catch (error) {
      console.error('Error fetching Pokemon:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateDisplayedPokemon = (pokemonList: Pokemon[], page: number) => {
    const startIndex = (page - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    setDisplayedPokemon(pokemonList.slice(startIndex, endIndex));
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    updateDisplayedPokemon(filteredPokemon, page);
    
    // Scroll ke atas saat ganti halaman
    if (appContainerRef.current) {
      appContainerRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const getPokemonClassification = useCallback((pokemon: Pokemon) => {
    const classifications = {
      types: pokemon.types.map(t => t.type.name),
      category: 'Pokémon',
      rarity: [] as string[],
      abilities: pokemon.abilities.map(a => ({
        name: a.ability.name,
        isHidden: a.is_hidden
      }))
    };

    if (legendaryPokemon.has(pokemon.id)) classifications.rarity.push('Legendaris');
    if (mythicalPokemon.has(pokemon.id)) classifications.rarity.push('Mitos');
    if (starterPokemon.has(pokemon.id)) classifications.rarity.push('Starter');
    if (fossilPokemon.has(pokemon.id)) classifications.rarity.push('Fosil');
    
    if (pokemon.name.includes('-') || pokemon.name.includes('nihilego') || pokemon.name.includes('buzzwole')) {
      classifications.rarity.push('Ultra Beast');
    }

    return classifications;
  }, []);

  const handleCardClick = (id: number) => {
    playFlipSound();
    const newFlippedCards = new Set(flippedCards);
    if (newFlippedCards.has(id)) {
      newFlippedCards.delete(id);
    } else {
      newFlippedCards.add(id);
    }
    setFlippedCards(newFlippedCards);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    setCurrentPage(1); // Reset ke halaman 1 saat pencarian
    
    if (!query.trim()) {
      setFilteredPokemon(allPokemon);
      updateDisplayedPokemon(allPokemon, 1);
      return;
    }
    
    const filtered = allPokemon.filter(pokemon => 
      pokemon.name.toLowerCase().includes(query) ||
      pokemon.id.toString().includes(query) ||
      pokemon.types.some(t => t.type.name.toLowerCase().includes(query))
    );
    setFilteredPokemon(filtered);
    updateDisplayedPokemon(filtered, 1);
  };

  const handleFilter = (type: string) => {
    setFilterType(type);
    setCurrentPage(1); // Reset ke halaman 1 saat filter
    
    if (type === 'all') {
      setFilteredPokemon(allPokemon);
      updateDisplayedPokemon(allPokemon, 1);
      return;
    }
    
    if (type === 'legendary' || type === 'mythical' || type === 'starter' || type === 'fossil') {
      const filtered = allPokemon.filter(p => {
        const classification = getPokemonClassification(p);
        return classification.rarity.includes(
          type === 'legendary' ? 'Legendaris' :
          type === 'mythical' ? 'Mitos' :
          type === 'starter' ? 'Starter' : 'Fosil'
        );
      });
      setFilteredPokemon(filtered);
      updateDisplayedPokemon(filtered, 1);
    } else {
      const filtered = allPokemon.filter(p => 
        p.types.some(t => t.type.name === type)
      );
      setFilteredPokemon(filtered);
      updateDisplayedPokemon(filtered, 1);
    }
  };

  const clearFilters = () => {
    setFilterType('all');
    setSearchQuery('');
    setFilteredPokemon(allPokemon);
    updateDisplayedPokemon(allPokemon, 1);
    setCurrentPage(1);
  };

  useEffect(() => {
    fetchAllPokemon();
  }, []);

  useEffect(() => {
    updateDisplayedPokemon(filteredPokemon, currentPage);
  }, [filteredPokemon, currentPage]);

  const buttonColors: Record<string, string> = {
    'all': '#4A90E2',
    'fire': '#FF5733',
    'water': '#3498DB',
    'grass': '#27AE60',
    'electric': '#F1C40F',
    'psychic': '#E91E63',
    'dragon': '#8E44AD',
    'legendary': '#F39C12',
    'mythical': '#9B59B6',
    'starter': '#1ABC9C',
    'fossil': '#795548'
  };

  return (
    <>
      <Head>
        <title>PokéDex - Advanced Classification System</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="app-container" ref={appContainerRef}>
        <header>
          <div className="header-content">
            <div className="logo-container">
              <img 
                src="https://upload.wikimedia.org/wikipedia/commons/9/98/International_Pok%C3%A9mon_logo.svg" 
                className="main-logo" 
                alt="Pokemon" 
              />
              <div className="subtitle">Advanced Classification System</div>
            </div>
            
            <div className="search-container">
              <div className="search-box">
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={handleSearch}
                  className="search-input" 
                  placeholder="Cari Pokemon berdasarkan nama, ID, atau tipe..."
                />
                <button className="search-btn">
                  <svg className="search-icon" viewBox="0 0 24 24">
                    <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
                  </svg>
                </button>
                {searchQuery && (
                  <button 
                    className="clear-search" 
                    onClick={() => setSearchQuery('')}
                  >
                    ✕
                  </button>
                )}
              </div>
              <div className="search-info">
                <span className="result-count">
                  Menampilkan {displayedPokemon.length} dari {filteredPokemon.length} Pokemon
                  {filteredPokemon.length > itemsPerPage && (
                    <span className="page-info"> (Halaman {currentPage} dari {Math.ceil(filteredPokemon.length / itemsPerPage)})</span>
                  )}
                </span>
                {searchQuery && (
                  <span className="search-query">
                    Hasil pencarian: "{searchQuery}"
                  </span>
                )}
              </div>
            </div>
          </div>
          
          <div className="filter-section">
            <div className="filter-container">
              <button 
                className={`btn-filter ${filterType === 'all' ? 'active' : ''}`}
                onClick={() => handleFilter('all')}
                style={{ background: buttonColors['all'] }}
              >
                All
              </button>
              
              {['fire', 'water', 'grass', 'electric', 'psychic', 'dragon'].map(type => (
                <button 
                  key={type}
                  className={`btn-filter ${filterType === type ? 'active' : ''}`}
                  onClick={() => handleFilter(type)}
                  style={{ background: buttonColors[type] }}
                >
                  <img src={getTypeIcon(type)} className="filter-icon-img" alt={type} />
                  {type === 'fire' ? 'Fire' : 
                   type === 'water' ? 'Water' : 
                   type === 'grass' ? 'Grass' : 
                   type === 'electric' ? 'Electric' : 
                   type === 'psychic' ? 'Psychic' : 'Dragon'}
                </button>
              ))}
              
              <button 
                className="btn-filter"
                onClick={() => handleFilter('legendary')}
                style={{ background: buttonColors['legendary'] }}
              >
                <img 
                  src="https://raw.githubusercontent.com/duiker101/pokemon-type-svg-icons/master/icons/normal.svg" 
                  className="filter-icon-img" 
                  style={{ filter: 'brightness(0) invert(1)' }} 
                  alt="legendary" 
                />
                Legendaris
              </button>
            </div>
            
            <div className="rarity-filter">
              <span className="filter-label">Filter Kelangkaan:</span>
              <button 
                className="rarity-btn" 
                onClick={() => handleFilter('legendary')}
                style={{ borderColor: buttonColors['legendary'], color: buttonColors['legendary'] }}
              >
                Legendary
              </button>
              <button 
                className="rarity-btn" 
                onClick={() => handleFilter('mythical')}
                style={{ borderColor: buttonColors['mythical'], color: buttonColors['mythical'] }}
              >
                Mythical
              </button>
              <button 
                className="rarity-btn" 
                onClick={() => handleFilter('starter')}
                style={{ borderColor: buttonColors['starter'], color: buttonColors['starter'] }}
              >
                Starter
              </button>
              <button 
                className="rarity-btn" 
                onClick={() => handleFilter('fossil')}
                style={{ borderColor: buttonColors['fossil'], color: buttonColors['fossil'] }}
              >
                Fossil
              </button>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="loader">Membuka Pokédex...</div>
        ) : filteredPokemon.length === 0 ? (
          <div className="no-results">
            <div className="no-results-icon">🔍</div>
            <h3>Tidak ada Pokemon yang ditemukan</h3>
            <p>Coba gunakan kata kunci lain atau hapus filter pencarian</p>
            <button className="clear-all-filters" onClick={clearFilters}>
              Hapus Semua Filter
            </button>
          </div>
        ) : (
          <>
            <div className="pokemon-grid">
              {displayedPokemon.map(pokemon => {
                const classification = getPokemonClassification(pokemon);
                const isFlipped = flippedCards.has(pokemon.id);
                
                return (
                  <div 
                    key={pokemon.id}
                    className={`pokemon-card type-${pokemon.types[0].type.name} ${isFlipped ? 'flipped' : ''}`}
                    onMouseEnter={playFlipSound}
                    onClick={() => handleCardClick(pokemon.id)}
                  >
                    <div className="card-inner">
                      {/* Front Card */}
                      <div className="card-front">
                        <div className="card-header">
                          <div className="id-section">
                            <span className="pokemon-id">#{pokemon.id.toString().padStart(3, '0')}</span>
                            {classification.rarity.length > 0 && (
                              <div className="rarity-badges">
                                {classification.rarity.map(rarity => (
                                  <span key={rarity} className={`rarity-badge ${rarity.toLowerCase().replace(' ', '-')}`}>
                                    {rarity === 'Legendaris' ? '👑' : 
                                     rarity === 'Mitos' ? '🌟' : 
                                     rarity === 'Starter' ? '🌱' : 
                                     rarity === 'Fosil' ? '🦴' : 
                                     rarity === 'Ultra Beast' ? '👽' : '⚡'}
                                    {rarity}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <div className="type-icons">
                            {pokemon.types.map(t => {
                              const tColor = getTypeColor(t.type.name);
                              return (
                                <div key={t.type.name} className="type-icon" style={{ backgroundColor: tColor }}>
                                  <img src={getTypeIcon(t.type.name)} alt={t.type.name} />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                        
                        <div className="pokemon-image">
                          <img 
                            src={pokemon.sprites.other["official-artwork"].front_default} 
                            alt={pokemon.name}
                            loading="lazy"
                          />
                        </div>
                        
                        <div className="classification-info">
                          <h3 className="pokemon-name">{pokemon.name}</h3>
                          <div className="species-category">
                            <span className="category-icon">🔬</span>
                            {classification.category || 'Pokémon'}
                          </div>
                        </div>
                        
                        <div className="type-tags">
                          {pokemon.types.map(t => {
                            const tColor = getTypeColor(t.type.name);
                            return (
                              <span key={t.type.name} className="type-tag" style={{ backgroundColor: tColor }}>
                                {t.type.name.charAt(0).toUpperCase() + t.type.name.slice(1)}
                              </span>
                            );
                          })}
                        </div>
                        
                        <div className="quick-stats">
                          <div className="stat-item">
                            <div className="stat-label">Tinggi</div>
                            <div className="stat-value">{pokemon.height / 10}m</div>
                          </div>
                          <div className="stat-item">
                            <div className="stat-label">Berat</div>
                            <div className="stat-value">{pokemon.weight / 10}kg</div>
                          </div>
                          <div className="stat-item">
                            <div className="stat-label">XP</div>
                            <div className="stat-value">{pokemon.base_experience}</div>
                          </div>
                        </div>
                        
                        <div className="flip-hint">
                          <span>🔄</span> Klik untuk detail klasifikasi
                        </div>
                      </div>
                      
                      {/* Back Card */}
                      <div className="card-back">
                        <div className="classification-details">
                          <h4>Klasifikasi Lengkap</h4>
                          
                          <div className="details-button-container">
                            <Link href={`/detail/${pokemon.id}`} className="details-toggle-btn">
                              🔍 Tampilkan Data Selengkapnya
                            </Link>
                          </div>
                          
                          <div className="classification-section type-section">
                            <h5><span className="section-icon">⚡</span> Tipe Elemental</h5>
                            <div className="type-details">
                              {pokemon.types.map((t, index) => {
                                const tColor = getTypeColor(t.type.name);
                                return (
                                  <div key={t.type.name} className="type-detail">
                                    <div className="type-header">
                                      <div className="type-icon-small" style={{ backgroundColor: tColor }}>
                                        <img src={getTypeIcon(t.type.name)} alt={t.type.name} />
                                      </div>
                                      <span className="type-name" style={{ color: tColor }}>
                                        {t.type.name.charAt(0).toUpperCase() + t.type.name.slice(1)}
                                      </span>
                                    </div>
                                    <div className="type-slot">Slot {index + 1}</div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                          
                          <div className="classification-section">
                            <h5><span className="section-icon">🔬</span> Kategori Spesies</h5>
                            <div className="category-display">
                              <div className="category-icon-large">🧬</div>
                              <div className="category-info">
                                <div className="category-name">{classification.category || 'Pokémon'}</div>
                                <div className="category-desc">Berdasarkan karakteristik biologis</div>
                              </div>
                            </div>
                          </div>
                          
                          <div className="classification-section">
                            <h5><span className="section-icon">🏆</span> Status Kelangkaan</h5>
                            <div className="rarity-details">
                              {classification.rarity.length > 0 ? (
                                classification.rarity.map(rarity => {
                                  const rarityClass = rarity.toLowerCase().replace(' ', '-');
                                  return (
                                    <div key={rarity} className={`rarity-item ${rarityClass}`}>
                                      <span className="rarity-icon">
                                        {rarity === 'Legendaris' ? '👑' : 
                                         rarity === 'Mitos' ? '🌟' : 
                                         rarity === 'Starter' ? '🌱' : 
                                         rarity === 'Fosil' ? '🦴' : '👽'}
                                      </span>
                                      <span className="rarity-name">{rarity}</span>
                                    </div>
                                  );
                                })
                              ) : (
                                <div className="rarity-item common">
                                  <span className="rarity-name">Biasa</span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="classification-section">
                            <h5><span className="section-icon">✨</span> Kemampuan (Abilities)</h5>
                            <div className="abilities-list">
                              {pokemon.abilities.map(ability => (
                                <div key={ability.ability.name} className={`ability-item ${ability.is_hidden ? 'hidden' : ''}`}>
                                  <span className="ability-name">{ability.ability.name.replace(/-/g, ' ')}</span>
                                  {ability.is_hidden && <span className="hidden-tag">TERSEMBUNYI</span>}
                                </div>
                              ))}
                            </div>
                          </div>
                          
                          <div className="classification-footer">
                            <div className="data-source">Data: PokéAPI v2</div>
                            <div className="classification-id">ID Klasifikasi: PKDX-{pokemon.id.toString().padStart(3, '0')}</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {filteredPokemon.length > itemsPerPage && (
              <Pagination
                currentPage={currentPage}
                totalItems={filteredPokemon.length}
                itemsPerPage={itemsPerPage}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </div>
    </>
  );
}