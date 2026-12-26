export function visibleHtml(html: string): string {
  const { body } = new DOMParser().parseFromString(html, 'text/html')
  body.querySelectorAll('li > p').forEach(paragraph => paragraph.replaceWith(...paragraph.childNodes))
  return body.innerHTML.replace(/\u200B|\s*\n\s*/g, '')
}
