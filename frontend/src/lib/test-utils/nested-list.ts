export function nestedListHtml(levels: number): string {
  let html = ''
  for (let level = levels; level > 0; level--)
    html = `<ul><li><p>L${level}</p>${html}</li></ul>`
  return html
}
