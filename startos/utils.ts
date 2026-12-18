import { T } from '@start9labs/start-sdk'
import profile from '../profile.json'
import { storeJson } from './fileModels/store.json'
import { sdk } from './sdk'

export const relayPort = 7447
export const operatorPort = 7448
export const relayHostId = 'relay'
export const relayInterfaceId = 'relay'
export const paymentsId = 'deadhop-payments'
/** Where deadhop payments' public volume is mounted, read-only. */
export const paymentsMount = '/mnt/payments'

/** The settings offered in Configure: profile.json, the same file the Umbrel app is checked against. */
export type Setting = {
  name: string
  label: string
  required: boolean
  services: string[]
  note: string
}
export const settings: Setting[] = profile.settings
export const whitelist = 'DEADHOP_RELAY_WHITELIST'

/** The keys come from deadhop payments on this server. */
export async function usesPayments(effects: T.Effects): Promise<boolean> {
  const keys = await storeJson.read((s) => s.keys).const(effects)
  return keys === 'payments' || keys === 'payments-admin'
}

/**
 * Every address StartOS gives the Relay interface (.local, LAN, onion, the
 * user's domains). The relay accepts them in AUTH and lists them on its
 * operator page. The service restarts when they change.
 */
export const relayAddresses = (effects: T.Effects) =>
  sdk.host
    .getOwn(
      effects,
      relayHostId,
      (host) =>
        host?.bindings[relayPort]?.interfaces[
          relayInterfaceId
        ]?.addressInfo.nonLocal.format() ?? [],
    )
    .const()
