import type { DayISO, FoodItem, PersistedState } from '../domain/types'
import { utcTimestamp } from './date'

export interface JsonExportItem {
  date: DayISO
  item: FoodItem
}

export const stateToJson = (state: PersistedState): string =>
  JSON.stringify(state, null, 2)

export const flattenedToJson = (entries: JsonExportItem[]): string =>
  JSON.stringify(entries, null, 2)

export const buildJsonFilename = (scope: string): string =>
  `nutrition-${scope}-${utcTimestamp()}.json`
