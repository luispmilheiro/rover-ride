import { faker } from '@faker-js/faker'

import { Customer, Order, Rover } from './types'
import { birthDateForAge } from './helpers'

/** Rover created by a test; only the code, model and daily rate vary. */
export function testRover(code: string, model: string, dailyRate = 60.00): Rover {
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

/** Adult customer with valid data from Faker; `overrides` sets the field under test. */
export function validCustomer(overrides: Partial<Customer> = {}): Customer {
  return {
    name: faker.person.fullName(),
    email: faker.internet.email().toLowerCase(),
    passport: faker.string.alphanumeric({ length: 9, casing: 'upper' }),
    birthDate: birthDateForAge(30),
    ...overrides,
  }
}

export function newReservationCode(): string {
  return `LR-${faker.string.alphanumeric({ length: 6, casing: 'upper' })}`
}

/** Confirmed 1-day order of the rover for the customer; `overrides` changes days, status or any other column. */
export function orderFor(roverId: string, rover: Rover, customer: Customer, overrides: Partial<Order> = {}): Order {
  const daysCount = overrides.daysCount ?? 1
  return {
    reservationCode: newReservationCode(),
    roverId,
    customerName: customer.name,
    customerEmail: customer.email,
    customerPassport: customer.passport,
    customerBirthDate: customer.birthDate,
    daysCount,
    dailyRate: rover.dailyRate,
    totalAmount: rover.dailyRate * daysCount,
    status: 'confirmed',
    ...overrides,
  }
}
