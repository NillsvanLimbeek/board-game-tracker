import type { Game } from 'contracts'

export function changeGame(games: Game[], id: number, change: (game: Game) => Game): Game[] {
  return games.map((game) => {
    if (game.id === id)
      return change(game)

    return game
  })
}
