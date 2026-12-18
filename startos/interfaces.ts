import { sdk } from './sdk'
import {
  operatorPort,
  relayHostId,
  relayInterfaceId,
  relayPort,
} from './utils'

// Two hosts, so that each has its own addresses: the relay may get a public
// domain while the operator page stays private.
export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  const relayOrigin = await sdk.MultiHost.of(effects, relayHostId).bindPort(
    relayPort,
    { protocol: 'ws', preferredExternalPort: relayPort },
  )
  const relay = sdk.createInterface(effects, {
    name: 'Relay',
    id: relayInterfaceId,
    description:
      'The address to give deadhop and its clients. Add a public domain here for customers, or an onion address for the service alone. A browser shows the public status page.',
    type: 'api',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '',
    query: {},
  })
  const operatorOrigin = await sdk.MultiHost.of(effects, 'operator').bindPort(
    operatorPort,
    { protocol: 'http' },
  )
  const operator = sdk.createInterface(effects, {
    name: 'Operator page',
    id: 'ui',
    description:
      "The relay's addresses, who can use each one, and whether your service is connected. It changes nothing and has no sign-in: keep it private.",
    type: 'ui',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '',
    query: {},
  })
  return [
    await relayOrigin.export([relay]),
    await operatorOrigin.export([operator]),
  ]
})
