import { describe, expect, it } from 'vitest'
import { kcalFrom, sumMacros } from './calc'
import type { FoodItem } from './types'

describe('kcalFrom', () => {
  it('calculates calories from macros with expected factors', () => {
    const macro = { protein_g: 25, carbs_g: 40, fats_g: 10 }
    expect(kcalFrom(macro)).toBeCloseTo(25 * 4 + 40 * 4 + 10 * 9)
  })
})

describe('sumMacros', () => {
  it('aggregates macros and kcal across items', () => {
    const items: FoodItem[] = [
      {
        id: 'a',
        name: 'Sample A',
        macro: { protein_g: 10, carbs_g: 20, fats_g: 5 },
        kcal: 10 * 4 + 20 * 4 + 5 * 9,
        source: 'manual',
        createdAt: '2024-01-01T00:00:00.000Z',
      },
      {
        id: 'b',
        name: 'Sample B',
        macro: { protein_g: 5, carbs_g: 15, fats_g: 2 },
        kcal: 5 * 4 + 15 * 4 + 2 * 9,
        source: 'search',
        sourceRef: 'mock:1',
        createdAt: '2024-01-01T01:00:00.000Z',
      },
    ]

    const totals = sumMacros(items)
    expect(totals.protein_g).toBeCloseTo(15)
    expect(totals.carbs_g).toBeCloseTo(35)
    expect(totals.fats_g).toBeCloseTo(7)
    expect(totals.kcal).toBeCloseTo(
      (10 * 4 + 20 * 4 + 5 * 9) + (5 * 4 + 15 * 4 + 2 * 9),
    )
  })
})
