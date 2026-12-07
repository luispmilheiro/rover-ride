import { Page, Locator } from '@playwright/test'

export class IdleDialog {
    readonly page: Page
    readonly dialog: Locator

    constructor(page: Page) {
        this.page = page
        this.dialog = page.getByRole('alertdialog', { name: 'Ainda está aí?' })
    }
}
