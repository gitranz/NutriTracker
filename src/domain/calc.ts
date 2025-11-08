import type { Macro, MacroTotals, FoodItem } from './types'

export const kcalFrom = (macro: Macro): number =>
  4 * macro.protein_g + 4 * macro.carbs_g + 9 * macro.fats_g

export const sumMacros = (items: FoodItem[]): MacroTotals =>
  items.reduce<MacroTotals>(
    (acc, item) => ({
      protein_g: acc.protein_g + item.macro.protein_g,
      carbs_g: acc.carbs_g + item.macro.carbs_g,
      fats_g: acc.fats_g + item.macro.fats_g,
      kcal: acc.kcal + item.kcal,
    }),
    { protein_g: 0, carbs_g: 0, fats_g: 0, kcal: 0 },
  )

export const roundDisplay = (value: number): number =>
  Math.round((value + Number.EPSILON) * 1) / 1

export const clampToZero = (value: number): number => (value < 0 ? 0 : value)

export const normalizeMacro = (macro: Macro): Macro => ({
  protein_g: clampToZero(macro.protein_g),
  carbs_g: clampToZero(macro.carbs_g),
  fats_g: clampToZero(macro.fats_g),
})
