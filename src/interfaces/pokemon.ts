export interface TournamentPokemon { 
    id: number; 
    name: string; 
    type: string;
    baseExperience: number; 
    wins: number; 
    losses: number; 
    ties: number; 
    winRate: number;
} 

export interface ApiPokemon {
    id: number;
    base_experience: number;
    types: object;
    name: string;
    sprites: {
        front_default: string
    }
}
