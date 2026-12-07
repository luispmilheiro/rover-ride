import { Page, Locator } from '@playwright/test'

import { Customer } from '../../types'
import { toDisplayDate } from '../../helpers'

export class BookingPage {
    readonly page: Page
    readonly nameInput: Locator
    readonly emailInput: Locator
    readonly passportInput: Locator
    readonly birthDateInput: Locator
    readonly confirmButton: Locator
    readonly orderError: Locator

    constructor(page: Page) {
        this.page = page
        this.nameInput = page.getByLabel('Nome completo')
        this.emailInput = page.getByLabel('E-mail')
        this.passportInput = page.getByLabel('Passaporte')
        this.birthDateInput = page.getByLabel('Data de nascimento')
        this.confirmButton = page.getByRole('button', { name: 'Confirmar reserva' })
        this.orderError = page.getByTestId('order-error')
    }

    /** Fills the form. A YYYY-MM-DD birth date is typed as DD/MM/YYYY; any other value as is. */
    async fillCustomer(customer: Customer) {
        await this.nameInput.fill(customer.name)
        await this.emailInput.fill(customer.email)
        await this.passportInput.fill(customer.passport)
        const birthDate = /^\d{4}-\d{2}-\d{2}$/.test(customer.birthDate)
            ? toDisplayDate(customer.birthDate)
            : customer.birthDate
        await this.birthDateInput.fill(birthDate)
    }

    async confirm() {
        await this.confirmButton.click()
    }
}
