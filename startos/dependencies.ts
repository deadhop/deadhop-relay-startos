import { sdk } from './sdk'
import { paymentsId, usesPayments } from './utils'

// deadhop payments, when Configure takes the keys from it. It need not be
// running: the relay only reads the public keys it publishes.
const payments = sdk.Dependency.optional(paymentsId, {
  description: {
    en_US:
      'The payment service whose messages this relay carries. The relay reads its public keys from here.',
  },
  metadata: {
    title: 'deadhop payments',
    icon: 'https://raw.githubusercontent.com/deadhop/deadhop-payments-startos/main/icon.svg',
  },
  versionRange: '>=0.1.0:0',
  kind: 'exists',
  enabled: async ({ effects }) => usesPayments(effects),
})

export const dependencies = sdk.Dependencies.of().addDependency(payments)
