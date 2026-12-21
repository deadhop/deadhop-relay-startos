import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

/** StartOS state: what was entered in Configure. */
export const shape = z.looseObject({
  // Whose messages the relay carries: deadhop payments on this server (both
  // of its keys, or only the admin one), or the keys entered by hand.
  keys: z
    .enum(['payments', 'payments-admin', 'entered'])
    .optional()
    .catch(undefined),
  // Setting name → value.
  settings: z.record(z.string(), z.string()).catch({}),
})

export const storeJson = FileHelper.json(
  {
    base: sdk.volumes.main,
    subpath: '/store.json',
  },
  shape,
)
