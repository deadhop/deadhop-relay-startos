<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://deadhop.run/docs/mark-fog.svg">
  <img alt="deadhop mark" src="https://deadhop.run/docs/mark.svg" width="72">
</picture>

# deadhop relay for StartOS

Your own Nostr relay for a deadhop service, packaged for [StartOS](https://start9.com).

[![CI](https://img.shields.io/github/actions/workflow/status/deadhop/deadhop-relay-startos/ci.yml?branch=main&style=for-the-badge&label=ci)](https://github.com/deadhop/deadhop-relay-startos/actions/workflows/ci.yml)
[![License](https://img.shields.io/github/license/deadhop/deadhop-relay-startos?style=for-the-badge)](LICENSE)
[![Docs](https://img.shields.io/badge/docs-deadhop.run-e8c547?style=for-the-badge)](https://deadhop.run/docs/relay/)

</div>

> [!WARNING]
> **Beta.** deadhop relay is beta software, and there could be bugs. Known problems are in the
> [open issues](https://github.com/deadhop/deadhop-relay-startos/issues); please report anything else you find.

[deadhop](https://deadhop.run) has no open port: customers and operators reach it only through
Nostr relays. This package runs [deadhop relay](https://github.com/deadhop/relay) on StartOS 0.4
for one deadhop service. Anyone may send that service a request, only the service may answer, and
the relay refuses everything else. It stores no notes and writes no message to disk.

## Install

1. Download `deadhop-relay_x86_64.s9pk` (or `_aarch64`) from the
   [releases page](https://github.com/deadhop/deadhop-relay-startos/releases).
2. In StartOS, choose **Sideload** (top bar) and pick the file.
3. StartOS asks one thing before the first start: whose messages the relay carries. If deadhop
   payments runs on this server, choose it and the package reads its public keys. For a service
   elsewhere, paste the keys its dashboard shows at the bottom of **Overview**.
4. Start the service and open the **Operator page** interface. It lists the relay's addresses and
   says who can use each one.
5. In the deadhop dashboard, under **Network › Relays**, add an address the service can use. The
   *Your deadhop service* health check turns green once it is connected.

## Reaching your relay

The relay has its own interface, **Relay**, apart from the Operator page, so you choose its
addresses without exposing the page. New addresses reach the relay by themselves.

| Address on the Relay interface | Who can use it | What it needs |
| --- | --- | --- |
| a public domain (`wss://relay.example.com`) | everyone, customers' browsers included | a domain, and a public gateway in StartOS |
| an onion address | the service, and clients that use Tor | the Tor service, and **Relays through Tor** on in deadhop payments' Configure |
| `.local` and LAN addresses | browsers on your network that trust your server's certificate | nothing |

The service itself needs one of the first two. On mainnet deadhop connects only to relays with a
certificate from a public authority, or to onion addresses.

Keep the Operator page private. It changes nothing, but it has no sign-in and shows your service's
public keys and how busy they are.

## Updates

The package follows the relay's releases, usually within a day and always within 7 days of a
release (the same day for a security fix). Sideload the new release over the installed one.
[RELEASING.md](RELEASING.md) says how each one is made.

## Problems

For problems with the package itself (installing, Configure, updates on StartOS),
[open an issue here](https://github.com/deadhop/deadhop-relay-startos/issues). Problems with the
relay's behaviour go to [deadhop/relay](https://github.com/deadhop/relay/issues).

## This repository

| Path | What |
| --- | --- |
| `startos/` | The package: manifest, daemon, Configure, interfaces, backups, versions (SDK 4.1.0) |
| `release.json` | What the package ships: the relay version, the packaging revision, the image pinned by digest. Only `just bump` writes it. |
| `profile.json` | The settings both platforms offer. The Umbrel app ([deadhop/umbrel](https://github.com/deadhop/umbrel)) has the same file. |
| `scripts/` | `startos.mjs` (bump, check, parity) and `release-lib.mjs`, shared byte for byte with deadhop/umbrel and the other StartOS packages |

`just check` is the gate, and CI builds both `.s9pk` files on every pull request.
[RELEASING.md](RELEASING.md) has the release steps.

## License

[MIT](LICENSE)
