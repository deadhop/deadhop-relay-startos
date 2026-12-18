import { FileHelper } from '@start9labs/start-sdk'
import { storeJson } from './fileModels/store.json'
import { sdk } from './sdk'
import {
  operatorPort,
  paymentsId,
  paymentsMount,
  relayAddresses,
  relayPort,
  usesPayments,
  whitelist,
} from './utils'

const operatorUrl = `http://127.0.0.1:${operatorPort}`

export const main = sdk.setupMain(async ({ effects }) => {
  const store = await storeJson.read().const(effects)
  const env: Record<string, string> = { ...store?.settings }

  // The public keys deadhop payments publishes, when Configure says so. The
  // volume holds public files only.
  const payments =
    (await usesPayments(effects)) &&
    (await effects.getInstalledPackages()).includes(paymentsId)
  let mounts = sdk.Mounts.of()
  if (payments)
    mounts = mounts.mountDependency({
      dependencyId: paymentsId,
      volumeId: 'public',
      subpath: null,
      mountpoint: paymentsMount,
      readonly: true,
    })
  const relay = sdk.SubContainer.of(
    effects,
    { imageId: 'relay' },
    mounts,
    'relay',
  )
  if (payments) {
    const rootfs = await relay.rootfs
    const keys =
      store?.keys === 'payments' ? ['server', 'admin'] : ['admin']
    const entries: string[] = []
    for (const k of keys) {
      // Watched: the relay restarts when the service first publishes its
      // keys, or changes them.
      const key = await FileHelper.string(
        `${rootfs}${paymentsMount}/${k}.pubkey`,
      )
        .read()
        .const(effects)
      if (key?.trim())
        entries.push(`${k === 'server' ? 'invoices' : k}=${key.trim()}`)
    }
    if (entries.length) env[whitelist] = entries.join(',')
  }

  // What only this package knows: StartOS runs the relay, the addresses it
  // gives it, and that its proxy, on the bridge, says who is connecting.
  env.DEADHOP_RELAY_PLATFORM = 'startos'
  env.DEADHOP_RELAY_PLATFORM_URLS = [
    ...new Set(await relayAddresses(effects)),
  ].join(',')
  env.DEADHOP_RELAY_TRUSTED_PROXIES = await sdk.getOsIp(effects)
  env.DEADHOP_RELAY_LISTEN = `0.0.0.0:${relayPort}`
  env.DEADHOP_RELAY_STATS_LISTEN = `0.0.0.0:${operatorPort}`

  return sdk.Daemons.of(effects)
    .addDaemon('relay', {
      subcontainer: relay,
      exec: { command: sdk.useEntrypoint(), env },
      ready: {
        display: 'Relay',
        gracePeriod: 30_000,
        fn: async () => {
          const ready = await fetch(`${operatorUrl}/ready`).catch(() => null)
          if (ready?.ok)
            return { result: 'success', message: 'Accepting connections' }
          if (ready)
            return {
              result: 'loading',
              message: payments
                ? 'Waiting for the keys of deadhop payments: start it once, or open the Operator page'
                : 'Waiting for its settings: open the Operator page, then Configure',
            }
          return { result: 'starting', message: null }
        },
      },
      requires: [],
    })
    .addHealthCheck('service', {
      ready: {
        display: 'Your deadhop service',
        fn: async () => {
          const stats = await fetch(`${operatorUrl}/stats.json`)
            .then((r) => r.json() as Promise<{ keys: { sessions: number }[] }>)
            .catch(() => null)
          const keys = stats?.keys ?? []
          const on = keys.filter((k) => k.sessions > 0).length
          if (keys.length > 0 && on === keys.length)
            return { result: 'success', message: 'Connected to this relay' }
          return {
            result: 'loading',
            message: on
              ? `${on} of ${keys.length} keys connected`
              : "Not connected yet: add one of this relay's addresses in the deadhop dashboard, under Network › Relays",
          }
        },
      },
      requires: ['relay'],
    })
})
