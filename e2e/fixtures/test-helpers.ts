import { Page } from '@playwright/test'

/**
 * Clear all localStorage data to ensure test isolation
 */
export async function clearStorage(page: Page) {
  await page.evaluate(() => {
    localStorage.clear()
  })
}

/**
 * Set localStorage data
 */
export async function setLocalStorage(page: Page, key: string, value: unknown) {
  await page.evaluate(
    ({ key, value }) => {
      localStorage.setItem(key, JSON.stringify(value))
    },
    { key, value },
  )
}

/**
 * Get localStorage data
 */
export async function getLocalStorage(page: Page, key: string) {
  return page.evaluate((key) => {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : null
  }, key)
}

/**
 * Wait for debounced save to complete (default 500ms + buffer)
 */
export async function waitForAutoSave(page: Page, timeMs = 600) {
  await page.waitForTimeout(timeMs)
}

/**
 * Wait for element to be visible with better error message
 */
export async function waitForVisible(page: Page, selector: string, timeout = 5000) {
  await page.waitForSelector(selector, { state: 'visible', timeout })
}
