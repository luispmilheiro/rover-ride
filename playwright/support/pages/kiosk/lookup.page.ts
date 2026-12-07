import { Page, Locator } from '@playwright/test'

import { waitForApp } from '../../helpers'

export class LookupPage {
    readonly page: Page
    readonly queryInput: Locator
    readonly searchButton: Locator
    readonly message: Locator

    constructor(page: Page) {
        this.page = page
        this.queryInput = page.getByLabel('Passaporte ou código da reserva')
        this.searchButton = page.getByRole('button', { name: 'Buscar' })
        this.message = page.getByRole('alert')
    }

    async go() {
        await this.page.goto('/lookup')
        await waitForApp(this.page)
    }

    async search(term: string) {
        await this.queryInput.fill(term)
        await this.searchButton.click()
    }
}
