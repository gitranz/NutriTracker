import type { MacroTotals } from '../domain/types'
import { roundDisplay } from '../domain/calc'

interface DayTotalsProps {
  totals: MacroTotals
}

const statClasses =
  'flex items-center gap-1 rounded-md bg-slate-800 px-3 py-1 text-sm font-semibold text-white shadow'

export const DayTotals = ({ totals }: DayTotalsProps) => (
  <div className="flex flex-wrap gap-3">
    <div className={statClasses}>
      <span className="uppercase text-xs text-slate-200">Protein</span>
      <span>{roundDisplay(totals.protein_g)} g</span>
    </div>
    <div className={statClasses}>
      <span className="uppercase text-xs text-slate-200">Carbs</span>
      <span>{roundDisplay(totals.carbs_g)} g</span>
    </div>
    <div className={statClasses}>
      <span className="uppercase text-xs text-slate-200">Fats</span>
      <span>{roundDisplay(totals.fats_g)} g</span>
    </div>
    <div className={`${statClasses} bg-brand`}>
      <span className="uppercase text-xs text-blue-100">kcal</span>
      <span>{roundDisplay(totals.kcal)}</span>
    </div>
  </div>
)
