# The app writes a Section's Markdown itself

A Section's text is Markdown, but it's written in a rich text editor (`UEditor`). The editor works with HTML here: `renderEditorHtml` turns the saved Markdown into it, using the `renderMarkdown` that also draws the reading page, and `toMarkdown` turns it back. Both sides then agree on what the text looks like.

## Considered Options

- **The editor's own Markdown mode.** Rejected: it reads more Markdown than the reading page shows. A line such as "# of players" or "---" would come back as something else, or disappear.

## Consequences

- The editor only gets the Tiptap extensions for bold, italic and lists, so it can't show formatting that isn't saved.
- Markdown decides by the characters around `**` whether it opens or closes bold, and gets it wrong when it could be both, as in `a**b**` or `**(2)**x`. A zero-width space settles it: written out it counts as a letter, and as the entity `&#8203;` it counts as punctuation. They're taken out again when the text is next saved.
- Two lists in a row take different markers (`-` and `*`, `1.` and `1)`), or Markdown would join them.
- Empty paragraphs aren't saved, as Markdown has none.
- The editor's list items have to start with a paragraph, or it moves the list inside out of the item. `renderEditorHtml` adds an empty one to an item that starts with a list. The reading page leaves it out.
- The editor doesn't nest lists deeper than 11 levels (`MAX_LIST_LEVELS`): in the **House rules** list on a 320px wide phone, level 11 has 24px left for its text, and deeper levels have less. Safari's HTML parser also drops text from some 250 levels on. A paste that would go deeper is refused with a message. Text that was saved deeper before stays as it is, as the parser for the reading page has no limit.
