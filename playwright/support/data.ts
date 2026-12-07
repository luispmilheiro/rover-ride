import { Order, Rover } from './types'
import { cleanAndInsertRover, cleanRover, deleteOrdersByPassport, insertOrder } from './db'

/**
 * Test data of a single test, handed to it by the `data` fixture.
 *
 * Every rover inserted here is registered, and the fixture removes it, along with its
 * orders (including the ones the test creates through the UI), when the test ends,
 * whether it passed or failed. Specs never call `db.ts` directly.
 */
export class TestData {
  private readonly rovers: Rover[] = []
  private readonly roverIds = new Set<string>()

  /** Inserts the test's rover, removing leftovers of an interrupted run first; returns its id. */
  async cleanAndInsertRover(rover: Rover): Promise<string> {
    // Registered before the insert, so a half-done insert is still cleaned.
    this.rovers.push(rover)
    const id = await cleanAndInsertRover(rover)
    this.roverIds.add(id)
    return id
  }

  /**
   * Inserts an order of a rover inserted by `cleanAndInsertRover` in this test.
   * Orders are removed through their rover, so any other rover (a seed one, for instance) is refused.
   */
  async insertOrder(order: Order) {
    if (!this.roverIds.has(order.roverId)) {
      throw new Error(`A reserva ${order.reservationCode} é de um rover que este teste não inseriu com data.cleanAndInsertRover; ela não seria apagada no fim.`)
    }
    await insertOrder(order)
  }

  /** Deletes the passport's orders on the given rovers only, for scenarios that fix the passport. */
  async deleteOrdersByPassport(passport: string, roverCodes: string[]) {
    await deleteOrdersByPassport(passport, roverCodes)
  }

  /** Removes every registered rover and its orders. Called by the fixture after the test. */
  async cleanAll() {
    const results = await Promise.allSettled(this.rovers.map((rover) => cleanRover(rover)))
    const failure = results.find((result) => result.status === 'rejected')
    if (failure) throw failure.reason
  }
}
