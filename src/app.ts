declare const angular: angular.IAngularStatic;

export const app = angular.module('pokemonTournament', []);

import { PokemonService } from './pokemon-tournament/pokemon-tournament.service.js';
import { PokemonTournamentController } from './pokemon-tournament/pokemon-tournament.component.js';

app.service('pokemonService', PokemonService);

app.component('pokemonTournament', {
    templateUrl: './src/pokemon-tournament/pokemon-tournament.template.html', // make sure this path is correct
    controller: PokemonTournamentController
});
