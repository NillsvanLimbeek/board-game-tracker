import type { Rule } from 'eslint'
import * as parserTs from '@typescript-eslint/parser'
import { RuleTester } from 'eslint'
import { describe, it } from 'vitest'
import * as parserVue from 'vue-eslint-parser'

type Sample = string | { code: string, filename: string }

interface Samples {
  allowed: Sample[]
  reported: Sample[]
}

RuleTester.describe = describe
RuleTester.it = it

// The parsers and options that @antfu/eslint-config sets for `.ts` and `.vue` files.
const PARSER_OPTIONS = {
  ecmaFeatures: { jsx: true },
  extraFileExtensions: ['.vue'],
  sourceType: 'module',
}

const TESTERS = {
  ts: new RuleTester({
    languageOptions: { parser: parserTs, parserOptions: PARSER_OPTIONS },
  }),
  vue: new RuleTester({
    languageOptions: {
      parser: parserVue,
      parserOptions: { ...PARSER_OPTIONS, parser: parserTs },
    },
  }),
}

function withFilename(sample: Sample, filename: string): Exclude<Sample, string> {
  if (typeof sample === 'string')
    return { code: sample, filename }
  return sample
}

export function testRule(name: string, rule: Rule.RuleModule, samples: Partial<Record<keyof typeof TESTERS, Samples>>): void {
  for (const extension of ['ts', 'vue'] as const) {
    const group = samples[extension]
    if (!group)
      continue

    TESTERS[extension].run(`${name} (.${extension})`, rule, {
      valid: group.allowed.map(sample => withFilename(sample, `sample.${extension}`)),
      invalid: group.reported.map(sample => ({
        ...withFilename(sample, `sample.${extension}`),
        errors: 1,
      })),
    })
  }
}
