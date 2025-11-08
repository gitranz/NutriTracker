import { get, set } from 'idb-keyval'
import type { DayISO, FoodItem, PersistedState, Settings } from '../domain/types'
import { applyMigrations, APP_STATE_VERSION } from './migrations'

const STORAGE_KEYS = {
  version: 'appVersion',
  entries: 'entriesByDay',
  settings: 'settings',
} as const

export const defaultSettings = (): Settings => ({
  foodProvider: 'mock',
  visionProvider: 'mock',
  foodApiKeys: {},
  visionApiKeys: {},
  enableVisionUploads: true,
})

export const defaultPersistedState = (): PersistedState => ({
  entriesByDay: {},
  settings: defaultSettings(),
})

export const loadPersistedState = async (): Promise<PersistedState> => {
  const [rawVersion, rawEntries, rawSettings] = await Promise.all([
    get<number>(STORAGE_KEYS.version),
    get<Record<DayISO, FoodItem[]>>(STORAGE_KEYS.entries),
    get<Settings>(STORAGE_KEYS.settings),
  ])

  const draft: PersistedState = {
    entriesByDay: rawEntries ?? {},
    settings: rawSettings ?? defaultSettings(),
  }

  const { state, version } = applyMigrations(draft, rawVersion ?? 0)

  if (version !== rawVersion) {
    await set(STORAGE_KEYS.version, version)
  }

  return state
}

export const persistEntries = async (entries: Record<DayISO, FoodItem[]>) =>
  set(STORAGE_KEYS.entries, entries)

export const persistSettings = async (settings: Settings) =>
  set(STORAGE_KEYS.settings, settings)

export const persistVersion = async () =>
  set(STORAGE_KEYS.version, APP_STATE_VERSION)
