import { test, expect, App } from '../../support'
import { faker } from '@faker-js/faker'

import { Customer, Rover } from '../../support/types'
import { addDays, birthDateForAge, toDisplayDate } from '../../support/helpers'
import { orderFor, testRover, validCustomer } from '../../support/factories'

type Field = 'name' | 'email' | 'passport' | 'birthDate'

// Opens the booking form for the rover with 1 day selected.
async function openBookingForm(app: App, rover: Rover) {
  await app.kiosk.catalogPage.go()
  await app.kiosk.catalogPage.selectRover(rover.model)
  await app.kiosk.daysPage.continue()
}

function fieldInput(app: App, field: Field) {
  const booking = app.kiosk.bookingPage
  return { name: booking.nameInput, email: booking.emailInput, passport: booking.passportInput, birthDate: booking.birthDateInput }[field]
}

// Value displayed by the form: passport in upper case, birth date as DD/MM/YYYY (RF-18).
function shownValue(customer: Customer, field: Field) {
  if (field === 'passport') return customer.passport.toUpperCase()
  if (field === 'birthDate') return /^\d{4}-\d{2}-\d{2}$/.test(customer.birthDate) ? toDisplayDate(customer.birthDate) : customer.birthDate
  return customer[field]
}

async function expectFieldIncorrect(app: App, field: Field, message: string) {
  await expect(fieldInput(app, field)).toHaveAttribute('aria-invalid', 'true')
  await expect(fieldInput(app, field)).toHaveAccessibleDescription(message)
}

async function expectOtherFieldsKept(app: App, customer: Customer, except: Field[]) {
  const fields: Field[] = ['name', 'email', 'passport', 'birthDate']
  for (const field of fields.filter((f) => !except.includes(f))) {
    await expect(fieldInput(app, field)).toHaveValue(shownValue(customer, field))
  }
}

// ---- Caminho principal ----

test('Confirmar a reserva com dados válidos @N07', async ({ app, data }) => {
  // Arrange
  const rover = testRover('RVR-401', 'Rover Teste N07 Valido')
  const customer = validCustomer()
  await data.cleanAndInsertRover(rover)
  await openBookingForm(app, rover)

  // Act
  await app.kiosk.bookingPage.fillCustomer(customer)
  await app.kiosk.bookingPage.confirm()

  // Assert
  await expect(app.kiosk.receiptPage.title).toBeVisible()
  await expect(app.kiosk.receiptPage.receipt).toBeVisible()
})

// ---- Idade mínima ----

test('Idade mínima de 18 anos completos na data da reserva | completa 18 anos hoje @N06', async ({ app, data }) => {
  // Arrange
  const rover = testRover('RVR-418', 'Rover Teste N06 Hoje')
  const customer = validCustomer({ birthDate: birthDateForAge(18) })
  await data.cleanAndInsertRover(rover)
  await openBookingForm(app, rover)

  // Act
  await app.kiosk.bookingPage.fillCustomer(customer)
  await app.kiosk.bookingPage.confirm()

  // Assert
  await expect(app.kiosk.receiptPage.title).toBeVisible()
})

test('Idade mínima de 18 anos completos na data da reserva | completa 18 anos amanhã @N06', async ({ app, data }) => {
  // Arrange
  const rover = testRover('RVR-419', 'Rover Teste N06 Amanha')
  const customer = validCustomer({ birthDate: addDays(birthDateForAge(18), 1) })
  await data.cleanAndInsertRover(rover)
  await openBookingForm(app, rover)

  // Act
  await app.kiosk.bookingPage.fillCustomer(customer)
  await app.kiosk.bookingPage.confirm()

  // Assert
  await expectFieldIncorrect(app, 'birthDate', 'O piloto precisa ter 18 anos ou mais.')
  await expect(app.kiosk.receiptPage.title).toHaveCount(0)
})

test('Recusar data de nascimento inexistente @N07', async ({ app, data }) => {
  // Arrange
  const rover = testRover('RVR-412', 'Rover Teste N07 Data Inexistente')
  const customer = validCustomer({ birthDate: '31/02/1990' })
  await data.cleanAndInsertRover(rover)
  await openBookingForm(app, rover)

  // Act
  await app.kiosk.bookingPage.fillCustomer(customer)
  await app.kiosk.bookingPage.confirm()

  // Assert
  await expectFieldIncorrect(app, 'birthDate', 'Informe uma data de nascimento válida')
  await expectOtherFieldsKept(app, customer, ['birthDate'])
})

test('Recusar data de nascimento no futuro @N07', async ({ app, data }) => {
  // Arrange
  const rover = testRover('RVR-413', 'Rover Teste N07 Data Futura')
  const customer = validCustomer({ birthDate: birthDateForAge(-1) })
  await data.cleanAndInsertRover(rover)
  await openBookingForm(app, rover)

  // Act
  await app.kiosk.bookingPage.fillCustomer(customer)
  await app.kiosk.bookingPage.confirm()

  // Assert: the refusal is checked first, so the absence check runs after the app responds
  await expectFieldIncorrect(app, 'birthDate', 'O piloto precisa ter 18 anos ou mais.')
  await expect(app.kiosk.receiptPage.title).toHaveCount(0)
  await expectOtherFieldsKept(app, customer, ['birthDate'])
})

// ---- Validação dos dados ----

const requiredExamples: { label: string, field: Field, code: string, message: string }[] = [
  { label: 'o nome completo', field: 'name', code: 'RVR-414', message: 'Informe o nome completo' },
  { label: 'o e-mail', field: 'email', code: 'RVR-415', message: 'Informe o e-mail' },
  { label: 'o passaporte', field: 'passport', code: 'RVR-416', message: 'Informe o passaporte' },
  { label: 'a data de nascimento', field: 'birthDate', code: 'RVR-417', message: 'Informe a data de nascimento' },
]

for (const example of requiredExamples) {
  test(`Exigir todos os dados do cliente | ${example.label} @N07`, async ({ app, data }) => {
    // Arrange
    const rover = testRover(example.code, `Rover Teste N07 Obrigatorio ${example.field}`)
    const customer = validCustomer({ [example.field]: '' })
    await data.cleanAndInsertRover(rover)
    await openBookingForm(app, rover)

    // Act
    await app.kiosk.bookingPage.fillCustomer(customer)
    await app.kiosk.bookingPage.confirm()

    // Assert
    await expectFieldIncorrect(app, example.field, example.message)
    await expectOtherFieldsKept(app, customer, [example.field])
  })
}

const nameExamples = [
  { size: 2, code: 'RVR-404', message: 'O nome deve ter pelo menos 3 caracteres' },
  { size: 3, code: 'RVR-402' },
  { size: 120, code: 'RVR-403' },
  { size: 121, code: 'RVR-405', message: 'O nome deve ter no máximo 120 caracteres' },
]

for (const example of nameExamples) {
  test(`Tamanho do nome completo | ${example.size} caracteres @N07`, async ({ app, data }) => {
    // Arrange
    const rover = testRover(example.code, `Rover Teste N07 Nome ${example.size}`)
    const customer = validCustomer({ name: 'A'.repeat(example.size) })
    await data.cleanAndInsertRover(rover)
    await openBookingForm(app, rover)

    // Act
    await app.kiosk.bookingPage.fillCustomer(customer)
    await app.kiosk.bookingPage.confirm()

    // Assert
    if (example.message) {
      await expectFieldIncorrect(app, 'name', example.message)
      await expectOtherFieldsKept(app, customer, ['name'])
    } else {
      await expect(app.kiosk.receiptPage.title).toBeVisible()
    }
  })
}

const passportExamples = [
  { size: 4, code: 'RVR-406', message: 'O passaporte deve ter pelo menos 5 caracteres' },
  { size: 5, code: 'RVR-407' },
  { size: 30, code: 'RVR-408' },
  { size: 31, code: 'RVR-409', message: 'O passaporte deve ter no máximo 30 caracteres' },
]

for (const example of passportExamples) {
  test(`Tamanho do passaporte | ${example.size} caracteres @N07`, async ({ app, data }) => {
    // Arrange
    const rover = testRover(example.code, `Rover Teste N07 Passaporte ${example.size}`)
    const customer = validCustomer({ passport: faker.string.alphanumeric({ length: example.size, casing: 'upper' }) })
    await data.cleanAndInsertRover(rover)
    await openBookingForm(app, rover)

    // Act
    await app.kiosk.bookingPage.fillCustomer(customer)
    await app.kiosk.bookingPage.confirm()

    // Assert
    if (example.message) {
      await expectFieldIncorrect(app, 'passport', example.message)
      await expectOtherFieldsKept(app, customer, ['passport'])
    } else {
      await expect(app.kiosk.receiptPage.title).toBeVisible()
    }
  })
}

const emailScenarios = [
  { title: 'Recusar e-mail sem formato de e-mail', email: 'cliente.rover.ride', code: 'RVR-410' },
  { title: 'Recusar e-mail sem ponto no domínio', email: 'ana@rover', code: 'RVR-411' },
]

for (const scenario of emailScenarios) {
  test(`${scenario.title} @N07`, async ({ app, data }) => {
    // Arrange
    const rover = testRover(scenario.code, `Rover Teste N07 Email ${scenario.code}`)
    const customer = validCustomer({ email: scenario.email })
    await data.cleanAndInsertRover(rover)
    await openBookingForm(app, rover)

    // Act
    await app.kiosk.bookingPage.fillCustomer(customer)
    await app.kiosk.bookingPage.confirm()

    // Assert
    await expectFieldIncorrect(app, 'email', 'Informe um e-mail válido')
    await expectOtherFieldsKept(app, customer, ['email'])
  })
}

// ---- Condições da confirmação ----

test('Recusar passaporte que já tem reserva confirmada @N08', async ({ app, data }) => {
  // Arrange: the passport already has a confirmed reservation of another rover
  const otherRover = testRover('RVR-481', 'Rover Teste N08 Ocupado')
  const rover = testRover('RVR-482', 'Rover Teste N08')
  const customer = validCustomer()
  const otherRoverId = await data.cleanAndInsertRover(otherRover)
  await data.insertOrder(orderFor(otherRoverId, otherRover, customer))
  await data.cleanAndInsertRover(rover)
  await openBookingForm(app, rover)

  // Act
  await app.kiosk.bookingPage.fillCustomer(customer)
  await app.kiosk.bookingPage.confirm()

  // Assert: the refusal is checked first, so the absence check runs after the app responds
  await expect(app.kiosk.bookingPage.orderError).toHaveText('Este passaporte já possui uma locação.')
  await expect(app.kiosk.receiptPage.title).toHaveCount(0)
  await expectOtherFieldsKept(app, customer, [])
})

test('Recusar quando o rover é reservado por outra pessoa durante o preenchimento @N09', async ({ app, data }) => {
  // Arrange
  const rover = testRover('RVR-491', 'Rover Teste N09')
  const customer = validCustomer()
  const otherPerson = validCustomer()
  const roverId = await data.cleanAndInsertRover(rover)
  await openBookingForm(app, rover)

  // Act
  await app.kiosk.bookingPage.fillCustomer(customer)
  await data.insertOrder(orderFor(roverId, rover, otherPerson))
  await app.kiosk.bookingPage.confirm()

  // Assert
  await expect(app.kiosk.bookingPage.orderError).toHaveText('Este rover está indisponível.')
  await expect(app.kiosk.receiptPage.title).toHaveCount(0)
  await expectOtherFieldsKept(app, customer, [])
})
