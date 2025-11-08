import { useMemo, useState } from 'react'
import { DashboardChart } from '../components/DashboardChart'
import type { DashboardPoint } from '../components/DashboardChart'
import { useNutritionStore } from '../store/useStore'
import { sumMacros } from '../domain/calc'
import type { DayISO } from '../domain/types'
import { withinRange } from '../io/date'

const rangeOptions = [
  { label: 'Last 14 days', value: 14 },
  { label: 'Last 30 days', value: 30 },
]

const formatDateLabel = (date: DayISO) =>
  date.slice(5) // MM-DD

export const DashboardPage = () => {
  const entriesByDay = useNutritionStore((state) => state.entriesByDay)
  const [rangeDays, setRangeDays] = useState(14)
  const [customFrom, setCustomFrom] = useState<DayISO | ''>('')
  const [customTo, setCustomTo] = useState<DayISO | ''>('')

  const sortedDays = useMemo(() => {
    const dates = Object.keys(entriesByDay) as DayISO[]
    return dates.sort()
  }, [entriesByDay])

  const computedData = useMemo(() => {
    if (sortedDays.length === 0) return []
    let subset = sortedDays
    if (customFrom || customTo) {
      subset = sortedDays.filter((date) =>
        withinRange(
          date,
          (customFrom || undefined) as DayISO | undefined,
          (customTo || undefined) as DayISO | undefined,
        ),
      )
    } else {
      subset = sortedDays.slice(-rangeDays)
    }
    return subset.map<DashboardPoint>((date) => {
      const totals = sumMacros(entriesByDay[date] ?? [])
      return {
        date: formatDateLabel(date),
        protein_g: totals.protein_g,
        carbs_g: totals.carbs_g,
        fats_g: totals.fats_g,
        kcal: totals.kcal,
      }
    })
  }, [entriesByDay, sortedDays, rangeDays, customFrom, customTo])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-600">
          Review rolling macro totals. Use filters to focus on specific ranges.
        </p>
      </div>

      <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col text-sm font-medium text-slate-700">
            Range
            <select
              value={rangeDays}
              onChange={(event) => setRangeDays(Number(event.target.value))}
              className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
              disabled={Boolean(customFrom || customTo)}
            >
              {rangeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <div className="text-xs uppercase text-slate-500">or set dates</div>
          <label className="flex flex-col text-sm font-medium text-slate-700">
            From
            <input
              type="date"
              value={customFrom}
              onChange={(event) =>
                setCustomFrom(event.target.value as DayISO | '')
              }
              className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-slate-700">
            To
            <input
              type="date"
              value={customTo}
              onChange={(event) =>
                setCustomTo(event.target.value as DayISO | '')
              }
              className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </label>
          {(customFrom || customTo) && (
            <button
              type="button"
              onClick={() => {
                setCustomFrom('')
                setCustomTo('')
              }}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              Clear custom range
            </button>
          )}
        </div>
      </div>

      {computedData.length > 0 ? (
        <DashboardChart data={computedData} />
      ) : (
        <div className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
          No data to display yet. Add foods in the Day view to see trends.
        </div>
      )}
    </div>
  )
}
