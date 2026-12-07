import { Page, Locator } from '@playwright/test'

export class ReceiptPage {
    readonly page: Page
    readonly title: Locator
    readonly lookupTitle: Locator
    readonly receipt: Locator
    readonly createdAt: Locator
    readonly reservationCode: Locator
    readonly roverModel: Locator
    readonly roverCode: Locator
    readonly total: Locator
    readonly customerName: Locator
    readonly customerPassport: Locator
    readonly finishButton: Locator

    constructor(page: Page) {
        this.page = page
        this.title = page.getByRole('heading', { name: 'Reserva confirmada!' })
        this.lookupTitle = page.getByRole('heading', { name: 'Sua reserva' })
        this.receipt = page.getByRole('article', { name: 'Recibo da reserva' })
        this.createdAt = page.getByTestId('receipt-created-at')
        this.reservationCode = page.getByTestId('reservation-code')
        this.roverModel = page.getByTestId('receipt-rover-model')
        this.roverCode = page.getByTestId('receipt-rover-code')
        this.total = page.getByTestId('receipt-total')
        this.customerName = page.getByTestId('receipt-customer-name')
        this.customerPassport = page.getByTestId('receipt-customer-passport')
        this.finishButton = page.getByRole('link', { name: 'Concluir' })
    }

    receiptText(text: string): Locator {
        return this.receipt.getByText(text, { exact: true })
    }

    async finish() {
        await this.finishButton.click()
    }
}
