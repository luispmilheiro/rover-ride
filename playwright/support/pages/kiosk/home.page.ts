import { Page, Locator } from '@playwright/test'

export class HomePage {
    readonly page: Page
    readonly rentButton: Locator

    constructor(page: Page) {
        this.page = page
        this.rentButton = page.getByRole('link', { name: 'Quero alugar um Rover' })
    }

    async go() {
        await this.page.goto('/')
    }

    async startRental() {
        await this.rentButton.click()
    }
}
