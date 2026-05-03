import { Pokemon, PokemonSpecies } from '@/types';;

const POKEAPI_BASE = 'https://pokeapi.co/api/v2';

export async function fetchAllPokemon(start = 1, end = 1025): Promise<Pokemon[]> {
  const promises = [];
  for (let i = start; i <= end; i++) {
    promises.push(fetchPokemonById(i));
  }
  return Promise.all(promises);
}

export async function fetchPokemonById(id: number): Promise<Pokemon> {
  const response = await fetch(`${POKEAPI_BASE}/pokemon/${id}`);
  if (!response.ok) throw new Error(`Failed to fetch Pokemon ${id}`);
  return response.json();
}

export async function fetchPokemonSpecies(id: number): Promise<PokemonSpecies> {
  const response = await fetch(`${POKEAPI_BASE}/pokemon-species/${id}`);
  if (!response.ok) throw new Error(`Failed to fetch species for Pokemon ${id}`);
  return response.json();
}