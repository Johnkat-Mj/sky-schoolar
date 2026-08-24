import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

import { test } from '@japa/runner'
import db from '@adonisjs/lucid/services/db'

const execFileAsync = promisify(execFile)

const REQUIRED_TABLES = [
  'adonis_schema',
  'users',
  'schools',
  'permissions',
  'roles',
  'role_permissions',
  'memberships',
  'membership_invitations',
  'membership_section_accesses',
  'membership_class_accesses',
  'audit_logs',
]

function assertTestDatabase() {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('Migration tests must run with NODE_ENV=test.')
  }

  const databaseName = process.env.DB_DATABASE ?? ''
  if (!databaseName.includes('test')) {
    throw new Error(`Refusing to reset non-test database "${databaseName}".`)
  }
}

test.group('database migrations', () => {
  test('migrates from an empty PostgreSQL test database', async ({ assert }) => {
    assertTestDatabase()

    try {
      await execFileAsync(process.execPath, ['ace.js', 'migration:fresh', '--force'], {
        cwd: new URL('../../', import.meta.url),
        env: {
          ...process.env,
          NODE_ENV: 'test',
        },
      })
    } catch (error) {
      const commandError = error as Error & { stdout?: string; stderr?: string }
      throw new Error(
        [
          'Unable to run migrations on the empty test database.',
          commandError.message,
          commandError.stdout,
          commandError.stderr,
        ]
          .filter(Boolean)
          .join('\n')
      )
    }

    const result = await db.rawQuery<{ rows: { table_name: string }[] }>(
      `
        select table_name
        from information_schema.tables
        where table_schema = 'public'
          and table_type = 'BASE TABLE'
      `
    )

    const tables = new Set(result.rows.map(row => row.table_name))

    for (const table of REQUIRED_TABLES) {
      assert.isTrue(tables.has(table), `Expected table "${table}" to exist after migrations`)
    }
  }).timeout(30_000)
})
