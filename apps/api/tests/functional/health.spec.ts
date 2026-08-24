import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'

test.group('health endpoint', group => {
  group.each.setup(() => testUtils.db().truncate())

  test('requires the secret token', async ({ client }) => {
    const response = await client.get('/health')

    response.assertStatus(401)
  })

  test('returns the health report when the secret token is valid', async ({ client, assert }) => {
    const response = await client.get('/health').header('x-secret-token', 'xx')

    assert.include([200, 503], response.status())
    assert.property(response.body(), 'isHealthy')
    assert.property(response.body(), 'checks')
  })
})
