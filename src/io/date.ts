import { format, parseISO } from 'date-fns'
import type { DayISO } from '../domain/types'

export const todayISO = (): DayISO =>
  format(new Date(), 'yyyy-MM-dd') as DayISO

export const toDayISO = (date: Date): DayISO =>
  format(date, 'yyyy-MM-dd') as DayISO

export const parseDayISO = (value: DayISO): Date => parseISO(`${value}T00:00:00Z`)

export const withinRange = (
  date: DayISO,
  from?: DayISO,
  to?: DayISO,
): boolean => {
  if (from && date < from) return false
  if (to && date > to) return false
  return true
}

export const utcTimestamp = (): string => format(new Date(), "yyyyMMdd'T'HHmmss'Z'")
