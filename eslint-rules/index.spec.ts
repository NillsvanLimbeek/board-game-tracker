import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { standards } from '.'

describe('the standards plugin', () => {
  it.each(Object.keys(standards.rules ?? {}))('has a spec for %s', (rule) => {
    expect(existsSync(join(import.meta.dirname, `${rule}.spec.ts`))).toBe(true)
  })
})
