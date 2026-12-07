import { Page } from '@playwright/test'

export function birthDateForAge(age: number): string {
  const today = new Date()
  const birthDate = new Date(today)

  birthDate.setFullYear(today.getFullYear() - age)

  return birthDate.toISOString().split('T')[0]
}

export function toDisplayDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-')

  if (!year || !month || !day) {
    throw new Error(`Invalid date format: "${isoDate}". Expected AAAA-MM-DD.`)
  }

  return `${day}/${month}/${year}`
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)

  return date.toISOString().split('T')[0]
}

/**
 * Advances the browser's fake clock (`page.clock.install()` must run before the page opens)
 * one second at a time. After `install()` the fake clock still flows in real time, so it is
 * paused first (100 ms ahead: `pauseAt` cannot go back) and only `runFor` moves it. The Kiosk
 * countdowns schedule each tick only after the screen re-renders, so a single long `runFor`
 * would fire just one tick. No real waiting happens.
 */
export async function passSeconds(page: Page, seconds: number) {
  const now = await page.evaluate(() => Date.now())
  await page.clock.pauseAt(now + 100)

  for (let i = 0; i < seconds; i++) {
    await page.clock.runFor(1000)
  }
}
