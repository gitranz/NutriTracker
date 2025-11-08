import { create } from 'zustand'
import type {
  DayISO,
  FoodDraft,
  FoodItem,
  Macro,
  PersistedState,
  Settings,
} from '../domain/types'
import {
  defaultSettings,
  loadPersistedState,
  persistEntries,
  persistSettings,
  persistVersion,
} from './persist'
import { kcalFrom, normalizeMacro } from '../domain/calc'
import { v4 as uuidv4 } from 'uuid'

type HydrationState = 'idle' | 'loading' | 'ready' | 'error'

interface NutritionStore {
  entriesByDay: PersistedState['entriesByDay']
  settings: Settings
  hydrationState: HydrationState
  lastError?: string
  hydrate: () => Promise<void>
  addFood: (date: DayISO, draft: FoodDraft) => FoodItem
  editFood: (
    date: DayISO,
    itemId: string,
    updates: { name?: string; macro?: Macro; notes?: string; quantity_g?: number },
  ) => void
  deleteFood: (date: DayISO, itemId: string) => void
  setSettings: (settings: Settings) => void
  importState: (state: PersistedState) => void
  clearDay: (date: DayISO) => void
}

const ensureItems = (
  entries: PersistedState['entriesByDay'],
  date: DayISO,
): FoodItem[] => entries[date] ?? []

export const useNutritionStore = create<NutritionStore>()((set, get) => ({
  entriesByDay: {},
  settings: defaultSettings(),
  hydrationState: 'idle',
  async hydrate() {
    if (get().hydrationState !== 'idle') return

    set({ hydrationState: 'loading', lastError: undefined })
    try {
      const persisted = await loadPersistedState()
      set({
        entriesByDay: persisted.entriesByDay,
        settings: persisted.settings,
        hydrationState: 'ready',
        lastError: undefined,
      })
      await persistVersion()
    } catch (error) {
      console.error('hydrate failed', error)
      set({
        hydrationState: 'error',
        lastError:
          error instanceof Error ? error.message : 'Failed to load data',
      })
    }
  },
  addFood(date, draft) {
    const macro = normalizeMacro(draft.macro)
    const item: FoodItem = {
      id: uuidv4(),
      name: draft.name.trim(),
      macro,
      kcal: kcalFrom(macro),
      source: draft.source,
      sourceRef: draft.sourceRef,
      quantity_g: draft.quantity_g,
      notes: draft.notes,
      createdAt: new Date().toISOString(),
    }

    set((state) => ({
      ...state,
      entriesByDay: {
        ...state.entriesByDay,
        [date]: [...ensureItems(state.entriesByDay, date), item],
      },
    }))
    void persistEntries(get().entriesByDay)
    return item
  },
  editFood(date, itemId, updates) {
    set((state) => {
      const items = ensureItems(state.entriesByDay, date)
      const nextItems = items.map((item) => {
        if (item.id !== itemId) return item
        const nextMacro = updates.macro
          ? normalizeMacro(updates.macro)
          : item.macro

        return {
          ...item,
          name: updates.name?.trim() ?? item.name,
          macro: nextMacro,
          kcal: updates.macro ? kcalFrom(nextMacro) : item.kcal,
          notes: updates.notes ?? item.notes,
          quantity_g:
            updates.quantity_g !== undefined
              ? updates.quantity_g
              : item.quantity_g,
        }
      })

      return {
        ...state,
        entriesByDay: {
          ...state.entriesByDay,
          [date]: nextItems,
        },
      }
    })
    void persistEntries(get().entriesByDay)
  },
  deleteFood(date, itemId) {
    set((state) => {
      const items = ensureItems(state.entriesByDay, date).filter(
        (item) => item.id !== itemId,
      )

      const nextEntries = { ...state.entriesByDay }
      if (items.length > 0) {
        nextEntries[date] = items
      } else {
        delete nextEntries[date]
      }

      return {
        ...state,
        entriesByDay: nextEntries,
      }
    })
    void persistEntries(get().entriesByDay)
  },
  setSettings(settings) {
    set((state) => ({
      ...state,
      settings: { ...settings },
    }))
    void persistSettings(get().settings)
  },
  importState(stateToMerge) {
    set((state) => {
      const mergedEntries: PersistedState['entriesByDay'] = {
        ...state.entriesByDay,
      }

      for (const [dateKey, items] of Object.entries(
        stateToMerge.entriesByDay,
      )) {
        const day = dateKey as DayISO
        const existing = ensureItems(mergedEntries, day)
        const existingIds = new Set(existing.map((item) => item.id))
        const deduped = [
          ...existing,
          ...items.filter((item) => !existingIds.has(item.id)),
        ]
        mergedEntries[day] = deduped
      }

      return {
        ...state,
        entriesByDay: mergedEntries,
        settings: stateToMerge.settings ?? state.settings,
      }
    })
    void persistEntries(get().entriesByDay)
    void persistSettings(get().settings)
  },
  clearDay(date) {
    set((state) => {
      const next = { ...state.entriesByDay }
      delete next[date]
      return {
        ...state,
        entriesByDay: next,
      }
    })
    void persistEntries(get().entriesByDay)
  },
}))
