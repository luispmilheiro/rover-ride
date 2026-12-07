import { test as base, expect, Page } from '@playwright/test'

import { HomePage } from './pages/kiosk/home.page'
import { CatalogPage } from './pages/kiosk/catalog.page'
import { DaysPage } from './pages/kiosk/days.page'
import { BookingPage } from './pages/kiosk/booking.page'
import { ReceiptPage } from './pages/kiosk/receipt.page'
import { LookupPage } from './pages/kiosk/lookup.page'
import { IdleDialog } from './pages/kiosk/idle-dialog'
import { TestData } from './data'

const createApp = (page: Page) => ({
  kiosk: {
    homePage: new HomePage(page),
    catalogPage: new CatalogPage(page),
    daysPage: new DaysPage(page),
    bookingPage: new BookingPage(page),
    receiptPage: new ReceiptPage(page),
    lookupPage: new LookupPage(page),
    idleDialog: new IdleDialog(page),
  },
})

export type App = ReturnType<typeof createApp>

export const test = base.extend<{ app: App, data: TestData }>({
  app: async ({ page }, use) => {
    await use(createApp(page))
  },
  // Test data lifecycle: the test inserts through `data`; the teardown after `use`
  // removes it whether the test passed or failed.
  data: async ({}, use) => {
    const data = new TestData()
    await use(data)
    await data.cleanAll()
  },
})

export { expect }
export type { TestData }
