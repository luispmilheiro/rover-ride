import { test as base, expect, Page } from '@playwright/test'

import { HomePage } from './pages/kiosk/home.page'
import { CatalogPage } from './pages/kiosk/catalog.page'
import { DaysPage } from './pages/kiosk/days.page'
import { BookingPage } from './pages/kiosk/booking.page'
import { ReceiptPage } from './pages/kiosk/receipt.page'
import { LookupPage } from './pages/kiosk/lookup.page'
import { IdleDialog } from './pages/kiosk/idle-dialog'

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

export const test = base.extend<{ app: App }>({
  app: async ({ page }, use) => {
    await use(createApp(page))
  },
})

export { expect }
