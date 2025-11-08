import { describe, expect, it } from 'vitest'
import { entriesToCsv, flattenEntries, CSV_HEADER } from './exportCsv'
import type { DayISO, FoodItem } from '../domain/types'

const sampleEntries: Record<DayISO, FoodItem[]> = {
  '2024-01-01': [
    {
      id: '1',
      name: 'Greek Yogurt',
      macro: { protein_g: 15, carbs_g: 10, fats_g: 0 },
      kcal: 4 * 15 + 4 * 10,
      source: 'manual',
      createdAt: '2024-01-01T07:00:00.000Z',
    },
  ],
}

describe('exportCsv', () => {
  it('flattens entries respecting filters', () => {
    const flat = flattenEntries(sampleEntries, { dates: ['2024-01-01'] })
    expect(flat).toHaveLength(1)
    expect(flat[0].date).toBe('2024-01-01')
    expect(flat[0].item.name).toBe('Greek Yogurt')
  })

  it('produces CSV with required columns', () => {
    const csv = entriesToCsv(flattenEntries(sampleEntries))
    const lines = csv.split('\n')
    expect(lines[0]).toBe(CSV_HEADER)
    expect(lines[1]).toContain('Greek Yogurt')
    expect(lines[1].split(',')).toHaveLength(8)
  })
})
