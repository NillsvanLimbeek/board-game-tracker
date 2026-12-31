import type { Locator } from '@playwright/test'

/** Every text the element shows from now on, also those too brief for an assertion to catch. */
export async function recordTexts(target: Locator): Promise<() => Promise<string[]>> {
  const texts = await target.evaluateHandle((el) => {
    const texts = [el.textContent]
    new MutationObserver(() => texts.push(el.textContent)).observe(el, {
      characterData: true,
      childList: true,
      subtree: true,
    })
    return texts
  })
  return () => texts.jsonValue()
}
