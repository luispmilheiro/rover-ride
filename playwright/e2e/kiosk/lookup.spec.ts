import { test, expect } from '../../support'
import { faker } from '@faker-js/faker'

import { Order, OrderStatus, Rover } from '../../support/types'
import { cleanAndInsertRover, cleanRover, insertOrder } from '../../support/db'
import { birthDateForAge } from '../../support/helpers'

// The values in docs/kiosk/consulta.md ("LR-7D2X5Q", "AB12345", "LR-1A2B3C", "CD67890") are examples of
// each class. Every test generates its own code and passport, keeping the class of the example
// (code or passport, lower case, spaces at the ends, part of the value), so tests never collide.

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

function newReservationCode() {
  return `LR-${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`
}

function newPassport() {
  return faker.string.alphanumeric({ length: 9, casing: 'upper' })
}

function reservation(roverId: string, rover: Rover, status: OrderStatus, overrides: Partial<Order> = {}): Order {
  return {
    reservationCode: newReservationCode(),
    roverId,
    customerName: faker.person.fullName(),
    customerEmail: faker.internet.email().toLowerCase(),
    customerPassport: newPassport(),
    customerBirthDate: birthDateForAge(30),
    daysCount: 2,
    dailyRate: rover.dailyRate,
    totalAmount: rover.dailyRate * 2,
    status,
    ...overrides,
  }
}

// Contexto: "Dado que existe uma reserva confirmada" (code and passport of this test).
async function insertConfirmedReservation(rover: Rover): Promise<{ roverId: string, confirmed: Order }> {
  const roverId = await cleanAndInsertRover(rover)
  const confirmed = reservation(roverId, rover, 'confirmed')
  await insertOrder(confirmed)
  return { roverId, confirmed }
}

// ---- Busca encontrada ----

const foundExamples: { term: string, by: 'code' | 'passport', transform: (value: string) => string, code: string }[] = [
  { term: '"LR-7D2X5Q"', by: 'code', transform: (v) => v, code: 'RVR-501' },
  { term: '"lr-7d2x5q"', by: 'code', transform: (v) => v.toLowerCase(), code: 'RVR-502' },
  { term: '"  LR-7D2X5Q  " (com espaços nas pontas)', by: 'code', transform: (v) => `  ${v}  `, code: 'RVR-503' },
  { term: '"AB12345"', by: 'passport', transform: (v) => v, code: 'RVR-504' },
  { term: '"ab12345"', by: 'passport', transform: (v) => v.toLowerCase(), code: 'RVR-505' },
  { term: '"  AB12345  " (com espaços nas pontas)', by: 'passport', transform: (v) => `  ${v}  `, code: 'RVR-506' },
]

for (const example of foundExamples) {
  test(`Encontrar a reserva pelo código ou pelo passaporte | ${example.term} @N10`, async ({ app }) => {
    // Arrange
    const rover = testRover(example.code, `Rover Teste N10 ${example.code}`)

    try {
      const { confirmed } = await insertConfirmedReservation(rover)
      const value = example.by === 'code' ? confirmed.reservationCode : confirmed.customerPassport
      await app.kiosk.lookupPage.go()

      // Act
      await app.kiosk.lookupPage.search(example.transform(value))

      // Assert
      await expect(app.kiosk.receiptPage.reservationCode).toHaveText(confirmed.reservationCode)
    } finally {
      await cleanRover(rover)
    }
  })
}

test('Ver o recibo da reserva com o título "Sua reserva" @N10', async ({ app }) => {
  // Arrange
  const rover = testRover('RVR-507', 'Rover Teste N10 Recibo')

  try {
    const { confirmed } = await insertConfirmedReservation(rover)
    await app.kiosk.lookupPage.go()

    // Act
    await app.kiosk.lookupPage.search(confirmed.reservationCode)

    // Assert
    await expect(app.kiosk.receiptPage.lookupTitle).toBeVisible()

    // Same receipt content shown on confirmation (RF-26 to RF-29)
    await expect(app.kiosk.receiptPage.createdAt).toHaveText(/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/)
    await expect(app.kiosk.receiptPage.reservationCode).toHaveText(confirmed.reservationCode)
    await expect(app.kiosk.receiptPage.roverModel).toHaveText(rover.model)
    await expect(app.kiosk.receiptPage.roverCode).toHaveText(rover.code)
    await expect(app.kiosk.receiptPage.receiptText('2 diárias × USD 60.00')).toBeVisible()
    await expect(app.kiosk.receiptPage.total).toHaveText('USD 120.00')
    await expect(app.kiosk.receiptPage.receiptText('Pagamento na retirada')).toBeVisible()
    await expect(app.kiosk.receiptPage.receiptText('Piloto')).toBeVisible()
    await expect(app.kiosk.receiptPage.customerName).toHaveText(confirmed.customerName)
    await expect(app.kiosk.receiptPage.customerPassport).toHaveText(confirmed.customerPassport)
    await expect(app.kiosk.receiptPage.receiptText('Apresente este código na retirada.')).toBeVisible()
  } finally {
    await cleanRover(rover)
  }
})

test('Dar prioridade ao código quando o termo corresponde a um código e a um passaporte @B3', async ({ app }) => {
  // Arrange: another confirmed reservation whose passport is the code of the Contexto reservation
  const rover = testRover('RVR-531', 'Rover Teste B3 A')
  const otherRover = testRover('RVR-532', 'Rover Teste B3 B')

  try {
    const { confirmed } = await insertConfirmedReservation(rover)
    const otherRoverId = await cleanAndInsertRover(otherRover)
    const other = reservation(otherRoverId, otherRover, 'confirmed', { customerPassport: confirmed.reservationCode })
    await insertOrder(other)
    await app.kiosk.lookupPage.go()

    // Act
    await app.kiosk.lookupPage.search(confirmed.reservationCode)

    // Assert
    await expect(app.kiosk.receiptPage.reservationCode).toHaveText(confirmed.reservationCode)
    await expect(app.kiosk.receiptPage.receipt).not.toContainText(other.reservationCode)
  } finally {
    await cleanRover(rover)
    await cleanRover(otherRover)
  }
})

test('Encontrar a reserva confirmada de um passaporte que também tem reserva cancelada @N11', async ({ app }) => {
  // Arrange
  const rover = testRover('RVR-511', 'Rover Teste N11 Confirmada e Cancelada')

  try {
    const { roverId, confirmed } = await insertConfirmedReservation(rover)
    await insertOrder(reservation(roverId, rover, 'cancelled', { customerPassport: confirmed.customerPassport }))
    await app.kiosk.lookupPage.go()

    // Act
    await app.kiosk.lookupPage.search(confirmed.customerPassport)

    // Assert
    await expect(app.kiosk.receiptPage.reservationCode).toHaveText(confirmed.reservationCode)
  } finally {
    await cleanRover(rover)
  }
})

// ---- Busca sem resultado ----

const notFoundExamples: { term: string, kind: string, code: string, build: (data: { confirmed: Order, cancelled: Order }) => string }[] = [
  { term: '"LR-1A2B3C"', kind: 'código de reserva cancelada', code: 'RVR-512', build: ({ cancelled }) => cancelled.reservationCode },
  { term: '"CD67890"', kind: 'passaporte que só tem reserva cancelada', code: 'RVR-513', build: ({ cancelled }) => cancelled.customerPassport },
  { term: '"LR-7D2X"', kind: 'parte de um código', code: 'RVR-514', build: ({ confirmed }) => confirmed.reservationCode.slice(0, 7) },
  { term: '"AB123"', kind: 'parte de um passaporte', code: 'RVR-515', build: ({ confirmed }) => confirmed.customerPassport.slice(0, 5) },
  { term: '"LR-000000"', kind: 'código que não existe', code: 'RVR-516', build: () => 'LR-000000' },
]

for (const example of notFoundExamples) {
  test(`Não encontrar reserva cancelada, inexistente ou com valor parcial | ${example.term} (${example.kind}) @N11`, async ({ app }) => {
    // Arrange: Contexto (confirmed reservation) + a cancelled reservation of another passport
    const rover = testRover(example.code, `Rover Teste N11 ${example.code}`)

    try {
      const { roverId, confirmed } = await insertConfirmedReservation(rover)
      const cancelled = reservation(roverId, rover, 'cancelled')
      await insertOrder(cancelled)
      await app.kiosk.lookupPage.go()

      // Act
      await app.kiosk.lookupPage.search(example.build({ confirmed, cancelled }))

      // Assert
      await expect(app.kiosk.lookupPage.message).toHaveText('Nenhuma reserva encontrada')
    } finally {
      await cleanRover(rover)
    }
  })
}

// ---- Campo obrigatório ----

const emptyExamples = [
  { label: 'vazio', term: '', code: 'RVR-521' },
  { label: 'só com espaços', term: '   ', code: 'RVR-522' },
]

for (const example of emptyExamples) {
  test(`Exigir o termo de busca antes de consultar | ${example.label} @N12`, async ({ app }) => {
    // Arrange
    const rover = testRover(example.code, `Rover Teste N12 ${example.code}`)

    try {
      await insertConfirmedReservation(rover)
      await app.kiosk.lookupPage.go()

      // Act
      await app.kiosk.lookupPage.search(example.term)

      // Assert
      await expect(app.kiosk.lookupPage.message).toHaveText('Informe o passaporte ou o código da reserva')
      // A search that runs puts the term in the URL (/lookup?reservation_code=...): none must happen
      await expect(app.kiosk.lookupPage.page).toHaveURL(/\/lookup$/)
    } finally {
      await cleanRover(rover)
    }
  })
}
