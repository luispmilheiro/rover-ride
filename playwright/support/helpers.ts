import { Page, expect } from '@playwright/test'

import { Rover } from './types'

/**
 * Returns the birth date (YYYY-MM-DD) of a person who turns `age` today, in UTC.
 * On 29 February, falls back to 28 February when the birth year is not a leap year.
 */
export function birthDateForAge(age: number): string {
  const today = new Date()
  const year = today.getUTCFullYear() - age
  const month = today.getUTCMonth()
  const lastDayOfMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate()
  const day = Math.min(today.getUTCDate(), lastDayOfMonth)

  return new Date(Date.UTC(year, month, day)).toISOString().split('T')[0]
}

export function toDisplayDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-')

  if (!year || !month || !day) {
    throw new Error(`Invalid date format: "${isoDate}". Expected YYYY-MM-DD.`)
  }

  return `${day}/${month}/${year}`
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)

  return date.toISOString().split('T')[0]
}

/**
 * Advances the browser's fake clock one second at a time.
 * Requires `page.clock.install()` before the page is opened.
 */
export async function passSeconds(page: Page, seconds: number) {
  const now = await page.evaluate(() => Date.now())
  await page.clock.pauseAt(now + 100) // pauseAt cannot move the clock backwards

  for (let i = 0; i < seconds; i++) {
    await page.clock.runFor(1000)
  }
}

/**
 * Waits until React has hydrated every link, button and input on the current page.
 * Polls from Node, so it also works when `page.clock` is installed.
 */
export async function waitForApp(page: Page) {
  await expect
    .poll(() => page.evaluate(() => {
      const elements = [...document.querySelectorAll('a[href], button, input')]
      return elements.length > 0 && elements.every((element) => Object.keys(element).some((key) => key.startsWith('__reactProps')))
    }), { message: 'A página não terminou de carregar.' })
    .toBe(true)
}

/** Rover created by a test; only the code, model and daily rate vary. */
export function testRover(code: string, model: string, dailyRate = 60.00): Rover {
  return {
    code,
    model,
    seats: 2,
    rangeKm: 100,
    maxSpeedKmh: 20,
    pressurized: false,
    dailyRate,
    description: 'Rover de teste da suíte automatizada.',
    features: [],
  }
}
