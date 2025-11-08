import type { PersistedState } from '../domain/types'

export const APP_STATE_VERSION = 1

interface MigrationResult {
  state: PersistedState
  version: number
}

export const applyMigrations = (
  state: PersistedState,
  fromVersion: number,
): MigrationResult => {
  let workingState = state
  let version = fromVersion

  if (version < 1) {
    version = 1
  }

  return {
    state: workingState,
    version,
  }
}
