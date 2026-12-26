export const STARTING_HEADINGS = ['Setup', 'A turn', 'Scoring', 'End'] as const

export const CURRENT_SECTION_MARGIN_PX = 40

export const SECTION_TEXT_CLASSES = 'wrap-break-word [&_:is(ul,ol)]:pl-6 [&_em]:text-muted [&_li]:mt-1 [&_ol]:list-decimal [&_strong]:font-bold [&_ul]:list-disc [&>*+*]:mt-3'

export const SECTION_EDITOR_ATTRIBUTES = {
  'role': 'textbox',
  'aria-multiline': 'true',
  'aria-labelledby': 'section-text-label',
  'autocapitalize': 'sentences',
  'autocorrect': 'on',
}
