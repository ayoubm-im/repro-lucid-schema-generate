import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

export default class Bug2 extends BaseCommand {
  static commandName = 'bug:2'
  static description = 'Reproduce bug 2: column name does not round-trip for several column-naming patterns'

  static options: CommandOptions = {
    startApp: true,
  }

  async run() {
    const { ReadingSchema } = await import('#database/_bug2')

    const columns = ['item1Qty', 'internalFlag', 'trailing', 'doubleSpace'] as const

    for (const col of columns) {
      this.logger.info(`Querying ReadingSchema.query().select('${col}') ...`)
      try {
        const row = await ReadingSchema.query().select(col).first()
        this.logger.success(`OK, ${col} = ${row?.[col]}`)
      } catch (error) {
        this.logger.error(`FAILED: ${(error as Error).message}`)
      }
    }
  }
}
