# The app writes a Section's Markdown itself

A Section's text is Markdown, but it's written in a rich text editor (`UEditor`). The editor works with HTML here: `renderMarkdown`, which also draws the reading page, turns the saved Markdown into it, and `toMarkdown` turns it back. Both sides then agree on what the text looks like.

## Considered Options

- **The editor's own Markdown mode.** Rejected: it reads more Markdown than the reading page shows. A line such as "# of players" or "---" would come back as something else, or disappear.

## Consequences

- The editor only gets the Tiptap extensions for bold, italic and lists, so it can't show formatting that isn't saved.
- Markdown decides by the characters around `**` whether it opens or closes bold, and gets it wrong when it could be both, as in `a**b**` or `**(2)**x`. A zero-width space settles it: written out it counts as a letter, and as the entity `&#8203;` it counts as punctuation. They're taken out again when the text is next saved.
- Two lists in a row take different markers (`-` and `*`, `1.` and `1)`), or Markdown would join them.
- Empty paragraphs aren't saved, as Markdown has none.
