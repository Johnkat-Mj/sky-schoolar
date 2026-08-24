import { defineConfig } from 'oxlint'
import { julrPreset } from '@julr/tooling-configs/oxc/lint'

export default defineConfig({
  extends: [julrPreset({ adonisjs: true })],

  // TODO: remove once https://github.com/oxc-project/oxc/issues/10223 is fixed
  ignorePatterns: [
    '**/.adonisjs/**',
    'routeTree.gen.ts',
    'node_modules/**',
    'dist/**',
    'build/**',
    '*.yml',
    // Référence design (Inertia+Laravel+React) — non édité, linter ignoré
    'design-inspi/**',
    // .output généré par TanStack Start
    '.output/**',
    // jk-ui components are vendored from the official registry
    'packages/ui/src/components/jk/**',
  ],
})
