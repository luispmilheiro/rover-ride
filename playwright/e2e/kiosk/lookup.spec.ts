import { test, expect, TestData } from '../../support'

import { Order, OrderStatus, Rover } from '../../support/types'
import { orderFor, testRover, validCustomer } from '../../support/factories'

// Each test generates its own reservation code and passport, keeping the class of the
// example in docs/kiosk/consulta.md (exact, lower case, padded with spaces or partial).

// 2-day reservation of a new customer, with a new code and passport.
function reservation(roverId: string, rover: Rover, status: OrderStatus, overrides: Partial<Order> = {}): Order {
  return orderFor(roverId, rover, validCustomer(), { daysCount: 2, status, ...overrides })
}

// Inserts the test's rover and a confirmed reservation of it.
async function insertConfirmedReservation(data: TestData, rover: Rover): Promise<{ roverId: string, confirmed: Order }> {
  const roverId = await data.cleanAndInsertRover(rover)
  const confirmed = reservation(roverId, rover, 'confirmed')
  await data.insertOrder(confirmed)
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
  test(`Encontrar a reserva pelo código ou pelo passaporte | ${example.term} @N10`, async ({ app, data }) => {
    // Arrange
    const rover = testRover(example.code, `Rover Teste N10 ${example.code}`)
    const { confirmed } = await insertConfirmedReservation(data, rover)
    const value = example.by === 'code' ? confirmed.reservationCode : confirmed.customerPassport
    await app.kiosk.lookupPage.go()

    // Act
    await app.kiosk.lookupPage.search(example.transform(value))

    // Assert
    await expect(app.kiosk.receiptPage.reservationCode).toHaveText(confirmed.reservationCode)
  })
}

test('Ver o recibo da reserva com o título "Sua reserva" @N10', async ({ app, data }) => {
  // Arrange
  const rover = testRover('RVR-507', 'Rover Teste N10 Recibo')
  const { confirmed } = await insertConfirmedReservation(data, rover)
  await app.kiosk.lookupPage.go()

  // Act
  await app.kiosk.lookupPage.search(confirmed.reservationCode)

  // Assert
  await expect(app.kiosk.receiptPage.lookupTitle).toBeVisible()

  // Same content as the confirmation receipt (RF-26 to RF-29)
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
})

test('Dar prioridade ao código quando o termo corresponde a um código e a um passaporte @B3', async ({ app, data }) => {
  // Arrange: a second reservation whose passport equals the first reservation's code
  const rover = testRover('RVR-531', 'Rover Teste B3 A')
  const otherRover = testRover('RVR-532', 'Rover Teste B3 B')
  const { confirmed } = await insertConfirmedReservation(data, rover)
  const otherRoverId = await data.cleanAndInsertRover(otherRover)
  const other = reservation(otherRoverId, otherRover, 'confirmed', { customerPassport: confirmed.reservationCode })
  await data.insertOrder(other)
  await app.kiosk.lookupPage.go()

  // Act
  await app.kiosk.lookupPage.search(confirmed.reservationCode)

  // Assert
  await expect(app.kiosk.receiptPage.reservationCode).toHaveText(confirmed.reservationCode)
  await expect(app.kiosk.receiptPage.receipt).not.toContainText(other.reservationCode)
})

test('Encontrar a reserva confirmada de um passaporte que também tem reserva cancelada @N11', async ({ app, data }) => {
  // Arrange
  const rover = testRover('RVR-511', 'Rover Teste N11 Confirmada e Cancelada')
  const { roverId, confirmed } = await insertConfirmedReservation(data, rover)
  await data.insertOrder(reservation(roverId, rover, 'cancelled', { customerPassport: confirmed.customerPassport }))
  await app.kiosk.lookupPage.go()

  // Act
  await app.kiosk.lookupPage.search(confirmed.customerPassport)

  // Assert
  await expect(app.kiosk.receiptPage.reservationCode).toHaveText(confirmed.reservationCode)
})

// ---- Busca sem resultado ----

const notFoundExamples: { term: string, kind: string, code: string, build: (orders: { confirmed: Order, cancelled: Order }) => string }[] = [
  { term: '"LR-1A2B3C"', kind: 'código de reserva cancelada', code: 'RVR-512', build: ({ cancelled }) => cancelled.reservationCode },
  { term: '"CD67890"', kind: 'passaporte que só tem reserva cancelada', code: 'RVR-513', build: ({ cancelled }) => cancelled.customerPassport },
  { term: '"LR-7D2X"', kind: 'parte de um código', code: 'RVR-514', build: ({ confirmed }) => confirmed.reservationCode.slice(0, 7) },
  { term: '"AB123"', kind: 'parte de um passaporte', code: 'RVR-515', build: ({ confirmed }) => confirmed.customerPassport.slice(0, 5) },
  { term: '"LR-000000"', kind: 'código que não existe', code: 'RVR-516', build: () => 'LR-000000' },
]

for (const example of notFoundExamples) {
  test(`Não encontrar reserva cancelada, inexistente ou com valor parcial | ${example.term} (${example.kind}) @N11`, async ({ app, data }) => {
    // Arrange: a confirmed reservation and a cancelled one with another passport
    const rover = testRover(example.code, `Rover Teste N11 ${example.code}`)
    const { roverId, confirmed } = await insertConfirmedReservation(data, rover)
    const cancelled = reservation(roverId, rover, 'cancelled')
    await data.insertOrder(cancelled)
    await app.kiosk.lookupPage.go()

    // Act
    await app.kiosk.lookupPage.search(example.build({ confirmed, cancelled }))

    // Assert
    await expect(app.kiosk.lookupPage.message).toHaveText('Nenhuma reserva encontrada')
  })
}

// ---- Campo obrigatório ----

const emptyExamples = [
  { label: 'vazio', term: '', code: 'RVR-521' },
  { label: 'só com espaços', term: '   ', code: 'RVR-522' },
]

for (const example of emptyExamples) {
  test(`Exigir o termo de busca antes de consultar | ${example.label} @N12`, async ({ app, data }) => {
    // Arrange
    const rover = testRover(example.code, `Rover Teste N12 ${example.code}`)
    await insertConfirmedReservation(data, rover)
    await app.kiosk.lookupPage.go()

    // Act
    await app.kiosk.lookupPage.search(example.term)

    // Assert
    await expect(app.kiosk.lookupPage.message).toHaveText('Informe o passaporte ou o código da reserva')
    // A submitted search adds the term to the URL (/lookup?reservation_code=...)
    await expect(app.kiosk.lookupPage.page).toHaveURL(/\/lookup$/)
  })
}
