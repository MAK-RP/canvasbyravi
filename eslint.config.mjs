import next from 'eslint-config-next/core-web-vitals'
import typescript from 'eslint-config-next/typescript'

export default [
  ...next,
  ...typescript,
  { files: ['tests/**'], rules: { '@typescript-eslint/no-explicit-any': 'off' } },
  { ignores: ['.next/', 'src/payload-types.ts', 'src/migrations/', 'src/app/(payload)/'] },
]
