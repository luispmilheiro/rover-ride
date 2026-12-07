import { Pool } from 'pg'
import { Kysely, PostgresDialect, CamelCasePlugin } from 'kysely'

import { Rover, Order } from './types'

interface Database {
    rovers: Rover,
    orders: Order
}

let instance: Kysely<Database> | undefined

// The connection is created on the first query, not on import: `npx playwright test --list`
// must load the suite even where DATABASE_URL is not set.
export function db(): Kysely<Database> {
    if (!instance) {
        const connectionString = process.env.DATABASE_URL
        if (!connectionString) throw new Error('Defina DATABASE_URL (veja .env.example).')

        instance = new Kysely<Database>({
            dialect: new PostgresDialect({
                pool: new Pool({
                    connectionString,
                    ssl: { rejectUnauthorized: false }
                })
            }),
            plugins: [new CamelCasePlugin()]
        })
    }
    return instance
}

// ---- rovers ----

export async function cleanRover(rover: Rover) {
    await db()
        .deleteFrom('orders')
        .where('roverId', 'in', db().selectFrom('rovers').select('id').where('code', '=', rover.code))
        .execute()
    await deleteRover(rover.code)
}

export async function cleanAndInsertRover(rover: Rover): Promise<string> {
    await cleanRover(rover)
    return insertRover(rover)
}

export async function insertRover(rover: Rover): Promise<string> {
    const { id } = await db()
        .insertInto('rovers')
        .values(rover)
        .returning('id')
        .executeTakeFirstOrThrow()
    return id as string
}

export async function deleteRover(code: string) {
    await db()
        .deleteFrom('rovers')
        .where('code', '=', code)
        .execute()
}

// ---- orders ----

export async function insertOrder(order: Order) {
    await db()
        .insertInto('orders')
        .values(order)
        .execute()
}

// Only the passport's reservations on the given test rovers: a reservation of the same
// passport on any other rover was not created by the suite and is never deleted.
export async function deleteOrdersByPassport(passport: string, roverCodes: string[]) {
    await db()
        .deleteFrom('orders')
        .where('customerPassport', '=', passport.toUpperCase())
        .where('roverId', 'in', db().selectFrom('rovers').select('id').where('code', 'in', roverCodes))
        .execute()
}
