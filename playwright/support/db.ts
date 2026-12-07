import { Pool } from 'pg'
import { Kysely, PostgresDialect, CamelCasePlugin } from 'kysely'

import { Rover, Order } from './types'

interface Database {
    rovers: Rover,
    orders: Order
}

let instance: Kysely<Database> | undefined

// Created on first use, so the suite can be listed without DATABASE_URL.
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

// Deletes the passport's orders on the given rovers only.
export async function deleteOrdersByPassport(passport: string, roverCodes: string[]) {
    await db()
        .deleteFrom('orders')
        .where('customerPassport', '=', passport.toUpperCase())
        .where('roverId', 'in', db().selectFrom('rovers').select('id').where('code', 'in', roverCodes))
        .execute()
}
