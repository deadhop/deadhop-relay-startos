import { setupManifest } from '@start9labs/start-sdk'
import release from '../../release.json'

// The image reference comes from release.json, which only `just bump` writes.
export const manifest = setupManifest({
  id: 'deadhop-relay',
  title: 'deadhop relay',
  license: 'MIT',
  packageRepo: 'https://github.com/deadhop/deadhop-relay-startos',
  upstreamRepo: 'https://github.com/deadhop/relay',
  marketingUrl: 'https://deadhop.run/docs/relay/',
  donationUrl: null,
  description: {
    short: {
      en_US: 'Your own Nostr relay for deadhop, and nothing else.',
    },
    long: {
      en_US:
        'Beta: deadhop relay is beta software, and there could be bugs. Known problems are in the open issues at https://github.com/deadhop/relay/issues. deadhop has no open port: customers and operators reach it only through Nostr relays. This is a relay of your own for it. Anyone may send a request to your service, only your service may answer, and everything else is refused. It takes the keys from deadhop payments on this server, or you enter those of a service elsewhere. It is not a general Nostr relay: it stores no notes, and writes no message to disk.',
    },
  },
  volumes: ['main'],
  images: {
    relay: {
      source: { dockerTag: release.images.relay },
      arch: ['x86_64', 'aarch64'],
      emulateMissing: false,
    },
  },
})
