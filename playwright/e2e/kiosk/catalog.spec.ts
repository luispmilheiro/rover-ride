import { test, expect } from '../../support'
import { faker } from '@faker-js/faker'

import { Customer, Rover } from '../../support/types'
import { cleanAndInsertRover, cleanRover, insertOrder, insertRover } from '../../support/db'
import { birthDateForAge } from '../../support/helpers'

// Seed rovers in the expected catalog order: daily rate ascending, ties by rover code.
const seedModelsInOrder = [
  'Tycho XR',     // RVR-001, USD 50.00
  'Vega S',       // RVR-021, USD 52.00
  'Pulsar RS',    // RVR-020, USD 54.00
  'Artemis One',  // RVR-011, USD 56.00
  'Orion',        // RVR-005, USD 60.00
  'Halo',         // RVR-012, USD 62.00
  'Meteor GT',    // RVR-022, USD 64.00
  'Umbra',        // RVR-013, USD 66.00
  'Selene LX',    // RVR-006, USD 68.00
  'Atlas XL',     // RVR-014, USD 70.00
]

function testRover(code: string, model: string, dailyRate: number): Rover {
  return {
    code,
    model,
    seats: 2,
    rangeKm: 100,
    maxSpeedKmh: 20,
    pressurized: false,
    dailyRate,
    description: 'Rover de teste da suíte automatizada.',
    features: [],
  }
}

function testCustomer(): Customer {
  return {
    name: faker.person.fullName(),
    email: faker.internet.email().toLowerCase(),
    passport: faker.string.alphanumeric({ length: 9, casing: 'upper' }),
    birthDate: birthDateForAge(30),
  }
}

test('Ver todos os rovers em ordem crescente de diária @N01', async ({ app }) => {
  // Arrange: the seed has rovers with daily rates of USD 50.00 (Tycho XR), 60.00 (Orion) and 70.00 (Atlas XL)

  // Act
  await app.kiosk.catalogPage.go()

  // Assert
  await expect(app.kiosk.catalogPage.roverList).toHaveCount(1)
  await expect
    .poll(async () => (await app.kiosk.catalogPage.roverModels.allTextContents()).filter((model) => seedModelsInOrder.includes(model)).sort())
    .toEqual([...seedModelsInOrder].sort())

  await expect
    .poll(async () => (await app.kiosk.catalogPage.roverModels.allTextContents()).filter((model) => seedModelsInOrder.includes(model)))
    .toEqual(seedModelsInOrder)
  const rates = (await app.kiosk.catalogPage.dailyRates.allTextContents()).map((text) => Number(text.match(/\d+\.\d{2}/)![0]))
  expect(rates).toEqual([...rates].sort((a, b) => a - b))
})

test('Desempatar pelo código do rover quando a diária é igual @N01', async ({ app }) => {
  // Arrange: RVR-031 is inserted first and its model sorts first alphabetically,
  // so only the tie-break by code puts RVR-030 ahead.
  const rover031 = testRover('RVR-031', 'Rover Teste N01 A', 58.00)
  const rover030 = testRover('RVR-030', 'Rover Teste N01 Z', 58.00)

  try {
    await cleanRover(rover030)
    await cleanAndInsertRover(rover031)
    await insertRover(rover030)

    // Act
    await app.kiosk.catalogPage.go()

    // Assert
    await expect
      .poll(async () => (await app.kiosk.catalogPage.roverModels.allTextContents()).filter((model) => model.startsWith('Rover Teste N01')))
      .toEqual([rover030.model, rover031.model])
  } finally {
    await cleanRover(rover030)
    await cleanRover(rover031)
  }
})

test('Manter visível o rover com reserva confirmada, sem preço e sem seleção @N02', async ({ app }) => {
  // Arrange
  const rover = testRover('RVR-102', 'Rover Teste N02', 72.00)
  const customer = testCustomer()

  try {
    const roverId = await cleanAndInsertRover(rover)
    await insertOrder({
      reservationCode: `LR-${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`,
      roverId,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPassport: customer.passport,
      customerBirthDate: customer.birthDate,
      daysCount: 1,
      dailyRate: rover.dailyRate,
      totalAmount: rover.dailyRate,
      status: 'confirmed',
    })

    // Act
    await app.kiosk.catalogPage.go()

    // Assert
    await expect(app.kiosk.catalogPage.unavailableBadge(rover.model)).toBeVisible()
    await expect(app.kiosk.catalogPage.dailyRate(rover.model)).toHaveCount(0)
    await expect(app.kiosk.catalogPage.roverLink(rover.model)).toHaveCount(0)
  } finally {
    await cleanRover(rover)
  }
})

test('O rover fica indisponível depois da minha reserva @N05', async ({ app }) => {
  // Arrange
  const rover = testRover('RVR-105', 'Rover Teste N05', 74.00)
  const customer = testCustomer()

  try {
    await cleanAndInsertRover(rover)

    // Dado que eu confirmei a reserva de um rover (pela tela)
    await app.kiosk.homePage.go()
    await app.kiosk.homePage.startRental()
    await app.kiosk.catalogPage.selectRover(rover.model)
    await app.kiosk.daysPage.continue()
    await app.kiosk.bookingPage.fillCustomer(customer)
    await app.kiosk.bookingPage.confirm()
    await expect(app.kiosk.receiptPage.title).toBeVisible()
    await app.kiosk.receiptPage.finish()

    // Act
    await app.kiosk.homePage.startRental()

    // Assert
    await expect(app.kiosk.catalogPage.unavailableBadge(rover.model)).toBeVisible()
  } finally {
    await cleanRover(rover)
  }
})
