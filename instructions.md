# deadhop relay

> **Beta.** deadhop relay is beta software, and there could be bugs. Known problems are in the
> open issues: https://github.com/deadhop/relay/issues

This service is a Nostr relay for your own deadhop service. Customers and operators reach deadhop
only through relays, and this one carries your service's messages and refuses everything else.

## Set it up

1. **Actions & Config → Configure**: choose deadhop payments on this server, or enter the public
   keys of a service elsewhere. Its dashboard shows them at the bottom of Overview.
2. Start the service and open the **Operator page** interface. It lists the relay's addresses.
3. Give the **Relay** interface an address your service can use. A public domain also works for
   customers' browsers. An onion address needs no domain, but it needs the Tor service, and
   **Relays through Tor** turned on in deadhop payments' Configure.
4. In the deadhop dashboard, under **Network › Relays**, add that address. The *Your deadhop
   service* health check turns green once the service is connected.

Keep another relay in deadhop until this one has proved itself.

## Keep the Operator page private

It has no sign-in. It shows your service's public keys and how busy they are, and changes nothing.
The Relay interface is the one to make public.

## Backups

The backup holds what you entered in Configure. The relay keeps no messages, so there is nothing
else to save.

More: https://deadhop.run/docs/relay/
