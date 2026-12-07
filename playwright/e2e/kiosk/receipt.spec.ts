import { test, expect } from '../../support'
import { faker } from '@faker-js/faker'

import { Customer } from '../../support/types'
import { cleanAndInsertRover, cleanRover, deleteOrdersByPassport } from '../../support/db'
import { birthDateForAge, passSeconds, testRover, toDisplayDate } from '../../support/helpers'

// Every test uses the scenario's passport (AB12345), which allows one confirmed reservation at a time.
test.describe.configure({ mode: 'default' })

// Before acting, each test deletes that passport's orders on these rovers only.
const fileRoverCodes = ['RVR-301', 'RVR-302', 'RVR-303', 'RVR-304']

function contextCustomer(): Customer {
  return {
    name: 'Ana Souza',
    email: faker.internet.email({ firstName: 'Ana', lastName: 'Souza' }).toLowerCase(),
    passport: 'ab12345',
    birthDate: birthDateForAge(30),
  }
}

test('Ver o recibo completo depois de confirmar @N04', async ({ app }) => {
  // Arrange
  const rover = testRover('RVR-301', 'Rover Teste N04 A')
  const customer = contextCustomer()

  try {
    await deleteOrdersByPassport(customer.passport, fileRoverCodes)
    await cleanAndInsertRover(rover)
    await app.kiosk.catalogPage.go()
    await app.kiosk.catalogPage.selectRover(rover.model)
    await app.kiosk.daysPage.chooseDays(2)
    await app.kiosk.daysPage.continue()
    await app.kiosk.bookingPage.fillCustomer(customer)

    // Act
    await app.kiosk.bookingPage.confirm()

    // Assert
    await expect(app.kiosk.receiptPage.title).toBeVisible()
    await expect(app.kiosk.receiptPage.receipt).toBeVisible()

    await expect(app.kiosk.receiptPage.createdAt).toHaveText(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/)
    await expect(app.kiosk.receiptPage.reservationCode).toHaveText(/^LR-[A-Z0-9]{6}$/)
    await expect(app.kiosk.receiptPage.roverModel).toHaveText(rover.model)
    await expect(app.kiosk.receiptPage.roverCode).toHaveText(rover.code)

    await expect(app.kiosk.receiptPage.receiptText('2 diárias × USD 60.00')).toBeVisible()
    await expect(app.kiosk.receiptPage.total).toHaveText('USD 120.00')
    await expect(app.kiosk.receiptPage.receiptText('Pagamento na retirada')).toBeVisible()

    await expect(app.kiosk.receiptPage.receiptText('Apresente este código na retirada.')).toBeVisible()
  } finally {
    await cleanRover(rover)
  }
})

test('Identificar o cliente como Piloto, sem e-mail e sem data de nascimento @N04', async ({ app }) => {
  // Arrange
  const rover = testRover('RVR-302', 'Rover Teste N04 B')
  const customer = contextCustomer()

  try {
    await deleteOrdersByPassport(customer.passport, fileRoverCodes)
    await cleanAndInsertRover(rover)
    await app.kiosk.catalogPage.go()
    await app.kiosk.catalogPage.selectRover(rover.model)
    await app.kiosk.daysPage.chooseDays(2)
    await app.kiosk.daysPage.continue()
    await app.kiosk.bookingPage.fillCustomer(customer)

    // Act
    await app.kiosk.bookingPage.confirm()

    // Assert
    await expect(app.kiosk.receiptPage.receiptText('Piloto')).toBeVisible()
    await expect(app.kiosk.receiptPage.customerName).toHaveText('Ana Souza')
    await expect(app.kiosk.receiptPage.customerPassport).toHaveText('AB12345')

    await expect(app.kiosk.receiptPage.receipt).not.toContainText(customer.email)

    await expect(app.kiosk.receiptPage.receipt).not.toContainText(toDisplayDate(customer.birthDate))
    await expect(app.kiosk.receiptPage.receipt).not.toContainText(customer.birthDate)
  } finally {
    await cleanRover(rover)
  }
})

const autoCloseExamples = [
  { seconds: 59, code: 'RVR-303' },
  { seconds: 60, code: 'RVR-304' },
]

for (const example of autoCloseExamples) {
  test(`Encerrar o recibo automaticamente depois de 60 segundos | ${example.seconds} segundos @B2`, async ({ app, page }) => {
    // Arrange: receipt on screen, browser clock installed
    const rover = testRover(example.code, `Rover Teste B2 ${example.seconds}s`)
    const customer = contextCustomer()

    try {
      await deleteOrdersByPassport(customer.passport, fileRoverCodes)
      await cleanAndInsertRover(rover)
      await page.clock.install()
      await app.kiosk.catalogPage.go()
      await app.kiosk.catalogPage.selectRover(rover.model)
      await app.kiosk.daysPage.chooseDays(2)
      await app.kiosk.daysPage.continue()
      await app.kiosk.bookingPage.fillCustomer(customer)
      await app.kiosk.bookingPage.confirm()
      await expect(app.kiosk.receiptPage.title).toBeVisible()

      // Act
      await passSeconds(page, example.seconds)

      // Assert
      if (example.seconds < 60) {
        await expect(app.kiosk.receiptPage.title).toBeVisible()
      } else {
        await expect(app.kiosk.homePage.rentButton).toBeVisible()
      }
    } finally {
      await cleanRover(rover)
    }
  })
}
