// Standalone copy of the `ReadingSchema` class from the generated schema.ts,
// isolated from bug 1's duplicate `OrderSchema` (which makes the generated
// file fail to import at all — see README).
import { BaseModel, column } from '@adonisjs/lucid/orm'

export class ReadingSchema extends BaseModel {
  static table = 'public.readings'

  @column({ isPrimary: true })
  declare id: number

  // digit next to an underscore
  @column()
  declare item1Qty: number

  // leading underscore
  @column()
  declare internalFlag: number

  // trailing underscore
  @column()
  declare trailing: number

  // doubled underscore
  @column()
  declare doubleSpace: number
}
