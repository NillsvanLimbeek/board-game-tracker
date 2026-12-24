import MarkdownIt from 'markdown-it'

// The "zero" preset leaves out everything not enabled here, and escapes HTML in the text.
const markdown = new MarkdownIt('zero').enable([
  'emphasis',
  'entity',
  'escape',
  'list',
  'newline',
])

/** The HTML for a Section's text, safe to insert: bold, italic and lists. Other Markdown and HTML show as plain text. */
export function renderMarkdown(text: string): string {
  return markdown.render(text)
}
