/** The headings that "Start with sections" adds. */
export const STARTING_HEADINGS = ['Setup', 'A turn', 'Scoring', 'End'] as const

/** How far below the chips a Section can start and still be the one you're in, in px. */
export const CURRENT_SECTION_MARGIN_PX = 40

/** How a Section's text looks, both while reading and while writing it. */
export const SECTION_TEXT_CLASSES = 'wrap-break-word [&_:is(ul,ol)]:pl-6 [&_em]:text-muted [&_li]:mt-1 [&_ol]:list-decimal [&_strong]:font-bold [&_ul]:list-disc [&>*+*]:mt-3'

/** What makes the editor for a Section's text a labelled text field that corrects like any other. */
export const SECTION_EDITOR_ATTRIBUTES = {
  'role': 'textbox',
  'aria-multiline': 'true',
  'aria-labelledby': 'section-text-label',
  'autocapitalize': 'sentences',
  'autocorrect': 'on',
}
