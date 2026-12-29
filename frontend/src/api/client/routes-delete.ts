export interface ApiDeleteRoutes {
  [route: `/api/games/${number}`]: {
    response: undefined
  }
  [route: `/api/games/${number}/expansions/${number}`]: {
    response: undefined
  }
  [route: `/api/games/${number}/sections/${number}`]: {
    response: undefined
  }
  [route: `/api/games/${number}/house-rules/${number}`]: {
    response: undefined
  }
}
