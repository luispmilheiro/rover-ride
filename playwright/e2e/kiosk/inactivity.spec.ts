import { test, expect, App } from '../../support'
import { faker } from '@faker-js/faker'
import { Page } from '@playwright/test'

import { Customer, Rover } from '../../support/types'
import { cleanAndInsertRover, cleanRover } from '../../support/db'
import { birthDateForAge, passSeconds } from '../../support/helpers'

// The browser clock is controlled with page.clock: no test waits 75 or 90 real seconds.

function testRover(code: string, model: string): Rover {
  return {
    code,
    model,
    seats: 2,
    rangeKm: 100,
    maxSpeedKmh: 20,
    pressurized: false,
    dailyRate: 60.00,
    description: 'Rover de teste da suíte automatizada.',
    features: [],
  }
}

function validCustomer(): Customer {
  return {
    name: faker.person.fullName(),
    email: faker.internet.email().toLowerCase(),
    passport: faker.string.alphanumeric({ length: 9, casing: 'upper' }),
    birthDate: birthDateForAge(30),
  }
}

// "Dado que estou informando meus dados da reserva": rover chosen, typing in the form.
async function startFillingData(app: App, page: Page, rover: Rover) {
  await cleanAndInsertRover(rover)
  await page.clock.install()
  await app.kiosk.catalogPage.go()
  await app.kiosk.catalogPage.selectRover(rover.model)
  await app.kiosk.daysPage.continue()
}

// ---- Perguntar se ainda estou aí ----

const askExamples = [
  { seconds: 74, code: 'RVR-601', visible: false },
  { seconds: 75, code: 'RVR-602', visible: true },
]

for (const example of askExamples) {
  test(`Perguntar se ainda estou aí depois de 75 segundos sem interação | ${example.seconds} segundos @B1`, async ({ app, page }) => {
    // Arrange
    const rover = testRover(example.code, `Rover Teste B1 ${example.code}`)

    try {
      await startFillingData(app, page, rover)
      await app.kiosk.bookingPage.nameInput.fill(validCustomer().name)

      // Act
      await passSeconds(page, example.seconds)

      // Assert
      if (example.visible) {
        await expect(app.kiosk.idleDialog.dialog).toBeVisible()
      } else {
        await expect(app.kiosk.idleDialog.dialog).toHaveCount(0)
      }
    } finally {
      await cleanRover(rover)
    }
  })
}

test('Recomeçar a contagem quando eu interajo com o totem @B1', async ({ app, page }) => {
  // Arrange
  const rover = testRover('RVR-603', 'Rover Teste B1 Interacao')
  const customer = validCustomer()

  try {
    await startFillingData(app, page, rover)
    await app.kiosk.bookingPage.nameInput.fill(customer.name)
    await passSeconds(page, 60)

    // Act
    await app.kiosk.bookingPage.emailInput.pressSequentially(customer.email)
    await passSeconds(page, 74)

    // Assert: still on the form being filled (without the restart, 134 s without interaction
    // would have ended the session and the question would also be gone)
    await expect(app.kiosk.bookingPage.emailInput).toHaveValue(customer.email)
    await expect(app.kiosk.idleDialog.dialog).toHaveCount(0)
  } finally {
    await cleanRover(rover)
  }
})

// ---- Voltar ao início sem resposta ----

const noAnswerExamples = [
  { seconds: 14, code: 'RVR-604' },
  { seconds: 15, code: 'RVR-605' },
]

for (const example of noAnswerExamples) {
  test(`Voltar ao início e descartar os dados sem resposta à pergunta | ${example.seconds} segundos @B1`, async ({ app, page }) => {
    // Arrange: rover chosen, data filled and not confirmed, the question is on screen
    const rover = testRover(example.code, `Rover Teste B1 ${example.code}`)

    try {
      await startFillingData(app, page, rover)
      await app.kiosk.bookingPage.fillCustomer(validCustomer())
      await passSeconds(page, 75)
      await expect(app.kiosk.idleDialog.dialog).toBeVisible()

      // Act
      await passSeconds(page, example.seconds)

      // Assert
      if (example.seconds < 15) {
        await expect(app.kiosk.idleDialog.dialog).toBeVisible()
      } else {
        await expect(app.kiosk.homePage.rentButton).toBeVisible()
        await app.kiosk.homePage.startRental()
        await app.kiosk.catalogPage.selectRover(rover.model)
        await app.kiosk.daysPage.continue()
        await expect(app.kiosk.bookingPage.nameInput).toHaveValue('')
        await expect(app.kiosk.bookingPage.emailInput).toHaveValue('')
        await expect(app.kiosk.bookingPage.passportInput).toHaveValue('')
        await expect(app.kiosk.bookingPage.birthDateInput).toHaveValue('')
      }
    } finally {
      await cleanRover(rover)
    }
  })
}

// ---- Tela inicial ----

test('Não contar inatividade na tela inicial @B2', async ({ app, page }) => {
  // Arrange
  await page.clock.install()
  await app.kiosk.homePage.go()

  // Act
  await passSeconds(page, 75)

  // Assert
  await expect(app.kiosk.idleDialog.dialog).toHaveCount(0)
  await expect(app.kiosk.homePage.rentButton).toBeVisible()
})
