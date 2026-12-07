import { Page, Locator } from '@playwright/test'

import { waitForApp } from '../../helpers'

export class HomePage {
    readonly page: Page
    readonly rentButton: Locator

    constructor(page: Page) {
        this.page = page
        this.rentButton = page.getByRole('link', { name: 'Quero alugar um Rover' })
    }

    async go() {
        await this.page.goto('/')
        await waitForApp(this.page)
    }

    async startRental() {
        await this.rentButton.click()
    }
}
