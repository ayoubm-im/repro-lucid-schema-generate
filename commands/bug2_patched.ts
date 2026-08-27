import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

export default class Bug2Patched extends BaseCommand {
  static commandName = 'bug:2:patched'
  static description = "Verify bug 2 is fixed, querying the real generated database/schema.ts (requires the patch + 'node ace schema:generate')"

  static options: CommandOptions = {
    startApp: true,
  }

  async run() {
    const { ReadingSchema } = await import('#database/schema')

    this.logger.info('Querying ReadingSchema.query().first() from the generated schema.ts ...')

    try {
      const row = await ReadingSchema.query().first()
      this.logger.success(`OK, ${JSON.stringify(row?.toJSON())}`)
    } catch (error) {
      this.logger.error(`FAILED: ${(error as Error).message}`)
    }
  }
}
