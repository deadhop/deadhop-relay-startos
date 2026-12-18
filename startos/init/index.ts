import { configure } from '../actions/configure'
import { actions } from '../actions'
import { restoreInit } from '../backups'
import { dependencies } from '../dependencies'
import { storeJson } from '../fileModels/store.json'
import { setInterfaces } from '../interfaces'
import { sdk } from '../sdk'
import { versionGraph } from '../versions'

// One form before the first start: a relay with no keys carries nothing.
const tasks = sdk.setupOnInit(async (effects) => {
  const store = await storeJson.read().once()
  if (!store?.keys)
    await sdk.action.createOwnTask(effects, configure, 'critical', {
      reason:
        'Choose whose messages this relay carries: deadhop payments on this server, or the keys of a service elsewhere',
    })
})

export const init = sdk.setupInit(
  restoreInit,
  versionGraph,
  setInterfaces,
  actions,
  dependencies,
  tasks,
)

export const uninit = sdk.setupUninit(versionGraph)
