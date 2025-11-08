import type { DayISO, FoodItem } from '../domain/types'
import { utcTimestamp } from './date'

export interface ExportFilter {
  from?: DayISO
  to?: DayISO
  dates?: DayISO[]
}

export interface FlatEntry {
  date: DayISO
  item: FoodItem
}

export const CSV_HEADER =
  'date,food_name,protein_g,carbs_g,fats_g,kcal,source,sourceRef'

const escapeCsv = (value: string): string => {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}

const numberToString = (value: number): string =>
  Number.isFinite(value) ? value.toFixed(2) : '0.00'

export const flattenEntries = (
  entriesByDay: Record<DayISO, FoodItem[]>,
  filter?: ExportFilter,
): FlatEntry[] => {
  const allowedDates = filter?.dates
  return Object.entries(entriesByDay)
    .filter(([date]) => {
      if (allowedDates) {
        return allowedDates.includes(date as DayISO)
      }
      if (filter?.from && date < filter.from) return false
      if (filter?.to && date > filter.to) return false
      return true
    })
    .flatMap(([date, items]) =>
      items.map((item) => ({ date: date as DayISO, item })),
    )
}

export const entriesToCsv = (flat: FlatEntry[]): string => {
  const rows = flat.map(({ date, item }) =>
    [
      date,
      escapeCsv(item.name),
      numberToString(item.macro.protein_g),
      numberToString(item.macro.carbs_g),
      numberToString(item.macro.fats_g),
      numberToString(item.kcal),
      item.source,
      item.sourceRef ? escapeCsv(item.sourceRef) : '',
    ].join(','),
  )
  return [CSV_HEADER, ...rows].join('\n')
}

export const buildCsvFilename = (scope: string): string =>
  `nutrition-${scope}-${utcTimestamp()}.csv`
