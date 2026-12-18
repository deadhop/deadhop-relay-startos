import { sdk } from './sdk'

// main holds only what was entered in Configure: the relay keeps nothing.
export const { createBackup, restoreInit } = sdk.setupBackups(async () =>
  sdk.Backups.ofVolumes('main'),
)
