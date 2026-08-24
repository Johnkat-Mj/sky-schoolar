import { BaseCommand } from '@adonisjs/core/ace'
import type { CommandOptions } from '@adonisjs/core/types/ace'

export default class PermissionsSeed extends BaseCommand {
  static commandName = 'permissions:seed'
  static description = 'Create or update the system permission catalogue (idempotent)'

  static options: CommandOptions = {
    startApp: true,
  }

  async run() {
    const { default: RbacService } = await import('#identity/services/rbac_service')

    await new RbacService().ensureSystemPermissions()

    this.logger.success('System permissions are up to date.')
  }
}
