import { describe, expect, it } from 'vitest'
import { nestedListHtml } from '@/lib/test-utils/nested-list'
import { visibleHtml } from '@/lib/test-utils/visible-html'
import { renderEditorHtml, renderMarkdown, toMarkdown } from './markdown'

describe('toMarkdown', () => {
  it.each([
    ['<p>Deal <strong>5 cards</strong>, <em>face down</em>.</p>', 'Deal **5 cards**, *face down*.'],
    ['<p>One</p><p>Two</p>', 'One\n\nTwo'],
    ['<p>One<br>Two</p>', 'One\\\nTwo'],
    ['<ul><li><p>One</p></li><li><p>Two</p></li></ul>', '- One\n- Two'],
    ['<p>First:</p><ol start="3"><li><p>One</p></li><li><p>Two</p></li></ol>', 'First:\n\n3. One\n4. Two'],
    ['<p></p>', ''],
    ['<p>  </p><p></p>', ''],
  ])('writes %s as Markdown', (html, markdown) => {
    expect(toMarkdown(html)).toBe(markdown)
  })

  it.each([
    ['a nested list', '<ol><li><p>One</p><ul><li><p>Deep</p><ol><li><p>Deeper</p></li></ol></li></ul></li><li><p>Two</p></li></ol>'],
    [
      'a list of 11 levels',
      nestedListHtml(11),
    ],
    ['a list inside an item from 10 on', '<ol start="10"><li><p>Ten</p><ul><li><p>Deep</p></li></ul></li></ol>'],
    ['a list under an empty item', '<ol><li><p>One</p></li><li><p></p><ul><li><p></p><ol><li><p>Deep</p></li></ol></li></ul></li><li><p>Three</p></li></ol>'],
    ['a list under an empty item that starts with an empty item', '<ol><li><p></p><ol><li><p></p></li><li><p>Deep</p></li></ol></li></ol>'],
    ['two lists in a row under an empty item', '<ul><li><p></p><ul><li><p>One</p></li></ul><ul><li><p>Other</p></li></ul></li></ul>'],
    ['two numbered lists in a row', '<ol><li><p>One</p></li></ol><ol><li><p>One again</p></li></ol>'],
    ['two bulleted lists in a row', '<ul><li><p>One</p></li></ul><ul><li><p>Other</p></li></ul>'],
    ['bold with italic inside', '<p><strong>Pay <em>1 food</em> each</strong></p>'],
    ['italic that starts within bold', '<p><strong>a<em>b</em></strong><em>c</em></p>'],
    ['italic with a space before a line break', '<p><em>face down</em><br><em>then flip</em></p>', '<p><em>face down </em><br><em>then flip</em></p>'],
    ['bold ending in punctuation right before a letter', '<p><strong>Note:</strong>text</p>'],
    ['bold starting with punctuation right after a letter', '<p>pay<strong>(2)</strong></p>'],
    ['text that looks like bold or italic', '<p>2 * 3 * 4, **x** and _y_</p>'],
    ['text that looks like a bullet', '<p>- one</p><p>+ two</p>'],
    ['text that looks like a number in a list', '<p>1. one</p><p>1) two</p>'],
    ['text that looks like a bullet after a line break', '<p>one<br>- two</p>'],
    ['other Markdown and HTML', '<p># 1 &lt;b&gt; &amp; `code` [a](b) &gt; ---</p>'],
    ['an entity and a backslash as they were typed', '<p>&amp;amp; \\ \\*</p>'],
    ['a web address', '<p>https://example.com/a_b_c</p>'],
  ])('keeps %s', (_, html, written = html) => {
    expect(visibleHtml(renderMarkdown(toMarkdown(written)))).toBe(visibleHtml(html))
  })

  it('leaves spaces at the edges of bold text out of the bold', () => {
    expect(toMarkdown('<p>Pay<strong> 1 food </strong>each<strong> </strong>turn</p>')).toBe('Pay **1 food** each turn')
  })
})

describe('renderEditorHtml', () => {
  it.each([
    ['1. - Food\n2. Discard', '<ol><li><p></p><ul><li>Food</li></ul></li><li>Discard</li></ol>'],
    ['- 3. Pay', '<ul><li><p></p><ol start="3"><li>Pay</li></ol></li></ul>'],
  ])('puts an empty paragraph before a list that an item starts with, in %j', (markdown, html) => {
    expect(renderEditorHtml(markdown).replaceAll('\n', '')).toBe(html)
  })

  it.each([
    'Deal **5** cards.\n\n1. One\n\n   - Deep\n2.\n3. Three',
    '<li><ol>',
  ])('renders %j like the reading page', (markdown) => {
    expect(renderEditorHtml(markdown)).toBe(renderMarkdown(markdown))
  })
})
