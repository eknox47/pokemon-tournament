import { PokemonService } from './pokemon-tournament.service.js';
import { ApiPokemon, TournamentPokemon } from '../interfaces/pokemon';

export class PokemonTournamentController {
  static $inject = ['$q', 'pokemonService'];

  public readonly POKEMON_COUNT = 16;
  private readonly MIN_ID = 1;
  private readonly MAX_ID = 151;

  pokemons: TournamentPokemon[] = [];

  beats: Record<string, string> = {
    water: 'fire',
    fire: 'grass',
    grass: 'electric',
    electric: 'water',
    ghost: 'psychic',
    psychic: 'fighting',
    fighting: 'dark',
    dark: 'ghost',
  };

  typeColors: Record<string, string> = {
    water: '#3399ff',
    fire: '#ff6633',
    grass: '#33cc33',
    electric: '#ffcc00',
    ghost: '#9966cc',
    psychic: '#ff66b2',
    fighting: '#cc3300',
    dark: '#333333',
    bug: '#33cc33',
    poison: '#9966cc',
    fairy: '#ff66b2',
    ice: '#65b2ffff',
    ground: '#6e594dff'
  };

  sortOptions: string[] = ["wins", "losses", "ties", "name", "id"]; 
  sortBy : string = "wins";
  direction : string = "desc";

  constructor(
    private $q: angular.IQService,
    private pokemonService: PokemonService
  ) {}

  getRandomIds(count: number, min: number, max: number): number[] {
    const range = max - min + 1;
    if (count > range) {
      throw new Error(`Count : ${count} is too big for this range of numbers : ${min} - ${max}`);
    }

    const ids = new Set<number>();
    while (ids.size < count) {
      ids.add(Math.floor(Math.random() * range) + min);
    }

    return Array.from(ids);
  }

  sortPokemons() {
    let result = this.pokemons;

    if (this.sortBy) {
      result = result.sort((a, b) => {
        let comparison = 0;
        if (this.sortBy === "name") {
          comparison = a.name.localeCompare(b.name);
        } else if (this.sortBy === "wins") {
          comparison = a.wins - b.wins;
        } else if (this.sortBy === "losses") {
          comparison = a.losses - b.losses;
        } else if (this.sortBy === "ties") {
          comparison = a.ties - b.ties;
        } else if (this.sortBy === "id") {
          comparison = a.id - b.id;
        }

        return this.direction === "desc" ? -comparison : comparison;
      });
    }

    this.pokemons = result;
  }

  formatPokemons(pokemons: ApiPokemon[]): TournamentPokemon[] {
    return pokemons.map((p) => {
      const typesArray = Array.isArray(p.types) ? p.types : [];
      const primaryType =
        (
          typesArray.find(
            (t: { slot: number; type: { name: string } }) => t.slot === 1
          ) || typesArray[0]
        )?.type.name || '';

      return {
        id: p.id,
        name: p.name,
        type: primaryType,
        baseExperience: p.base_experience,
        wins: 0,
        losses: 0,
        ties: 0,
        winRate: 0,
        image: p.sprites.front_default,
        color: this.typeColors[primaryType] || '#999999',
      };
    });
  }

  pokemonFight = (a: TournamentPokemon, b: TournamentPokemon): void => {
    let winner: TournamentPokemon | null = null;

    if (this.beats[a.type] === b.type) winner = a;
    else if (this.beats[b.type] === a.type) winner = b;
    else if (a.baseExperience > b.baseExperience) winner = a;
    else if (b.baseExperience > a.baseExperience) winner = b;

    if (winner === a) {
      a.wins++;
      b.losses++;
    } else if (winner === b) {
      b.wins++;
      a.losses++;
    } else {
      a.ties++;
      b.ties++;
    }

    [a, b].forEach(p => {
      const total = p.wins + p.losses + p.ties;
      p.winRate = total > 0 ? +(p.wins / total * 100).toFixed(1) : 0;
    });
  };

  runTournament = (fighters: TournamentPokemon[]): void => {
    for (let i = 0; i < fighters.length; i++) {
      for (let j = i + 1; j < fighters.length; j++) {
        this.pokemonFight(fighters[i], fighters[j]);
      }
    }
  };

  getPokemons(): void {
    const ids = this.getRandomIds(this.POKEMON_COUNT, this.MIN_ID, this.MAX_ID);
    const requests = ids.map((id) => this.pokemonService.getPokemonById(id));

    this.$q
      .all(requests)
      .then((results: ApiPokemon[]) => {
        const fighters : TournamentPokemon[] = this.formatPokemons(results);
        this.runTournament(fighters);
        this.pokemons = fighters;
        this.sortPokemons();
      })
      .catch((err) => console.error(err));
  }

  $onInit() {
    this.getPokemons();
  }
}
