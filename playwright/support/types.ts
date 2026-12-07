export interface Rover {
  id?: string,
  code: string,
  model: string,
  seats: number,
  rangeKm: number,
  maxSpeedKmh: number,
  pressurized: boolean,
  dailyRate: number,
  description: string,
  features: string[],
  imageUrl?: string | null,
  createdAt?: string,
  updatedAt?: string
}

export type OrderStatus = 'confirmed' | 'cancelled'

export interface Order {
  id?: string,
  reservationCode: string,
  roverId: string,
  customerName: string,
  customerEmail: string,
  customerPassport: string,
  customerBirthDate: string,
  daysCount: number,
  dailyRate: number,
  totalAmount: number,
  status: OrderStatus,
  createdAt?: string
}

export interface Customer {
  name: string,
  email: string,
  passport: string,
  birthDate: string
}
