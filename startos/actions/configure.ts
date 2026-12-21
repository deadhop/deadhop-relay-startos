import { storeJson } from '../fileModels/store.json'
import { sdk } from '../sdk'
import { paymentsId, settings, whitelist } from '../utils'

const { InputSpec, Value, Variants } = sdk

const key = '(npub1[02-9ac-hj-np-z]{58}|[0-9a-fA-F]{64})'
const entry = `\\s*([ -+\\--<>-~]{1,32}=)?\\s*${key}\\s*`
const keysSetting = settings.find((s) => s.name === whitelist)!

// The keys can come from deadhop payments on this server; the other fields
// are the settings in profile.json, the file the Umbrel app is checked against.
const inputSpec = InputSpec.of({
  keys: Value.union({
    name: 'Your deadhop service',
    description:
      'Whose messages this relay carries. It refuses everything else.',
    default: 'payments',
    variants: Variants.of({
      payments: {
        name: 'deadhop payments on this server',
        spec: InputSpec.of({
          carry: Value.select({
            name: 'Carry',
            description:
              'Both keys serve customers and operators. The admin key alone keeps only your own administration traffic on this relay.',
            default: 'both',
            values: {
              both: 'Customers and operators',
              admin: 'Operators only',
            },
          }),
        }),
      },
      entered: {
        name: 'A service elsewhere (enter its keys)',
        spec: InputSpec.of({
          whitelist: Value.text({
            name: keysSetting.label,
            description: keysSetting.note,
            default: null,
            required: true,
            placeholder: 'invoices=npub1...,admin=npub1...',
            patterns: [
              {
                regex: `^${entry}(,${entry})*$`,
                description:
                  'Public keys (npub1... or 64 hex characters), comma-separated, each with an optional label. Never an nsec.',
              },
            ],
          }),
        }),
      },
    }),
  }),
  ...Object.fromEntries(
    settings
      .filter((s) => s.name !== whitelist)
      .map((s) => [
        s.name,
        Value.text({
          name: s.label,
          description: s.note,
          default: null,
          required: s.required,
        }),
      ]),
  ),
})

export const configure = sdk.Action.withInput(
  'configure',
  {
    name: 'Configure',
    description:
      "Whose messages the relay carries, and its name. The Operator page shows the relay's addresses and whether your service is connected.",
    warning: null,
    allowedStatuses: 'any',
    group: 'Configuration',
    visibility: 'enabled',
  },
  inputSpec,
  async ({ effects }) => {
    const store = await storeJson.read().const(effects)
    const { [whitelist]: entered, ...rest } = store?.settings ?? {}
    // Before the first save, offer deadhop payments only where it is installed.
    const installed = await effects.getInstalledPackages()
    const keys =
      store?.keys ?? (installed.includes(paymentsId) ? 'payments' : 'entered')
    return {
      ...rest,
      keys:
        keys === 'entered'
          ? { selection: 'entered' as const, value: { whitelist: entered } }
          : {
              selection: 'payments' as const,
              value: {
                carry:
                  keys === 'payments' ? ('both' as const) : ('admin' as const),
              },
            },
    }
  },
  async ({ effects, input }) => {
    const { keys, ...rest } = input
    // Keep only what was entered: an empty field leaves the setting unset.
    const values: Record<string, string> = {}
    for (const [k, v] of Object.entries(rest as Record<string, unknown>))
      if (typeof v === 'string' && v.trim() !== '') values[k] = v.trim()
    if (keys.selection === 'entered')
      values[whitelist] = keys.value.whitelist.trim()
    const source =
      keys.selection === 'entered'
        ? 'entered'
        : keys.value.carry === 'both'
          ? 'payments'
          : 'payments-admin'
    // Replace, not merge: a field emptied here must disappear from the service.
    await storeJson.write(effects, { keys: source, settings: values })
  },
)
