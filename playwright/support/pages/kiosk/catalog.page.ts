import { Page, Locator } from '@playwright/test'

import { waitForApp } from '../../helpers'

export class CatalogPage {
    readonly page: Page
    readonly title: Locator
    readonly roverList: Locator
    readonly roverModels: Locator
    readonly dailyRates: Locator

    constructor(page: Page) {
        this.page = page
        this.title = page.getByRole('heading', { name: 'Conheça nossa frota' })
        this.roverList = page.getByRole('main').getByRole('list')
        this.roverModels = this.roverList.getByRole('heading', { level: 2 })
        this.dailyRates = this.roverList.getByText(/^USD \d+\.\d{2} por diária$/)
    }

    async go() {
        await this.page.goto('/rovers')
        await waitForApp(this.page)
    }

    roverTile(model: string): Locator {
        return this.page
            .getByTestId('rover-tile')
            .filter({ has: this.page.getByRole('heading', { name: model, exact: true }) })
    }

    roverLink(model: string): Locator {
        return this.page
            .getByRole('link')
            .filter({ has: this.page.getByRole('heading', { name: model, exact: true }) })
    }

    unavailableBadge(model: string): Locator {
        return this.roverTile(model).getByText('Indisponível', { exact: true })
    }

    dailyRate(model: string): Locator {
        return this.roverTile(model).getByText(/^USD \d+\.\d{2} por diária$/)
    }

    async selectRover(model: string) {
        await this.roverLink(model).click()
    }
}
