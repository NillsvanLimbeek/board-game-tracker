import type { Game } from 'contracts'

export function changeGame(games: Game[], id: number, change: (game: Game) => Game): Game[] {
  return games.map(game => game.id === id
    ? change(game)
    : game)
}
