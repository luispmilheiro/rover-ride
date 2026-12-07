import { test, expect } from '../../support'

import { Rover } from '../../support/types'
import { cleanAndInsertRover, cleanRover } from '../../support/db'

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

test('Começar com 1 diária escolhida @N03', async ({ app }) => {
  // Arrange: Contexto, a rover available with a daily rate of USD 60.00
  const rover = testRover('RVR-201', 'Rover Teste N03 A')

  try {
    await cleanAndInsertRover(rover)
    await app.kiosk.catalogPage.go()

    // Act
    await app.kiosk.catalogPage.selectRover(rover.model)

    // Assert
    await expect(app.kiosk.daysPage.dayOption(1)).toBeChecked()
    await expect(app.kiosk.daysPage.orderTotal).toHaveText('USD 60.00')
  } finally {
    await cleanRover(rover)
  }
})

test('Oferecer somente 1, 2 ou 3 diárias com o total de cada opção @N03', async ({ app }) => {
  // Arrange
  const rover = testRover('RVR-202', 'Rover Teste N03 B')

  try {
    await cleanAndInsertRover(rover)
    await app.kiosk.catalogPage.go()

    // Act
    await app.kiosk.catalogPage.selectRover(rover.model)

    // Assert
    await expect(app.kiosk.daysPage.dayRadios).toHaveCount(3)
    await expect(app.kiosk.daysPage.dayRadios.nth(0)).toHaveAccessibleName('1 diária USD 60.00')
    await expect(app.kiosk.daysPage.dayRadios.nth(1)).toHaveAccessibleName('2 diárias USD 120.00')
    await expect(app.kiosk.daysPage.dayRadios.nth(2)).toHaveAccessibleName('3 diárias USD 180.00')
  } finally {
    await cleanRover(rover)
  }
})

const summaryExamples = [
  { days: 1, code: 'RVR-203', breakdown: 'USD 60.00 × 1 diária', total: 'USD 60.00' },
  { days: 2, code: 'RVR-204', breakdown: 'USD 60.00 × 2 diárias', total: 'USD 120.00' },
  { days: 3, code: 'RVR-205', breakdown: 'USD 60.00 × 3 diárias', total: 'USD 180.00' },
]

for (const example of summaryExamples) {
  test(`Atualizar o resumo conforme a quantidade de diárias | ${example.days} diária(s) @N03`, async ({ app }) => {
    // Arrange
    const rover = testRover(example.code, `Rover Teste N03 ${example.days}D`)

    try {
      await cleanAndInsertRover(rover)
      await app.kiosk.catalogPage.go()
      await app.kiosk.catalogPage.selectRover(rover.model)

      // Act
      await app.kiosk.daysPage.chooseDays(example.days)

      // Assert
      await expect(app.kiosk.daysPage.orderBreakdown).toHaveText(example.breakdown)
      await expect(app.kiosk.daysPage.orderTotal).toHaveText(example.total)
    } finally {
      await cleanRover(rover)
    }
  })
}
