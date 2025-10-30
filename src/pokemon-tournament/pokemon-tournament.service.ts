const URL = 'https://pokeapi.co/api/v2/pokemon/';

export class PokemonService {
  static $inject = ['$http'];

  constructor(private $http: angular.IHttpService) {}

  getPokemonById(id: number | string): angular.IPromise<any> {
    return this.$http
      .get(`${URL}${id}`)
      .then(res => res.data)
      .catch(err => {
        console.error('Error fetching Pokémon:', err);
        throw err;
      });
  }
}
