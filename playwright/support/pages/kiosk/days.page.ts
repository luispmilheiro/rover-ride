import { Page, Locator } from '@playwright/test'

export class DaysPage {
    readonly page: Page
    readonly daysOptions: Locator
    readonly dayRadios: Locator
    readonly orderBreakdown: Locator
    readonly orderTotal: Locator
    readonly continueButton: Locator

    constructor(page: Page) {
        this.page = page
        this.daysOptions = page.getByRole('group', { name: 'Quantas diárias?' })
        this.dayRadios = this.daysOptions.getByRole('radio')
        this.orderBreakdown = page.getByTestId('order-breakdown')
        this.orderTotal = page.getByTestId('order-total')
        this.continueButton = page.getByRole('link', { name: 'Continuar' })
    }

    private radioByDays(days: number): Locator {
        const label = days === 1 ? '1 diária' : `${days} diárias`
        return this.page.getByRole('radio', { name: new RegExp(`^${label} `) })
    }

    dayOption(days: number): Locator {
        return this.daysOptions.locator(this.radioByDays(days))
    }

    async chooseDays(days: number) {
        // The radio is visually hidden and its label intercepts the click: click the option's label.
        await this.daysOptions.locator('label', { has: this.radioByDays(days) }).click()
    }

    async continue() {
        await this.continueButton.click()
    }
}
