import { useMemo, useState } from 'react'
import { ExportPanel } from '../components/ExportPanel'
import { useNutritionStore } from '../store/useStore'
import { todayISO } from '../io/date'
import type { DayISO } from '../domain/types'

export const DataPage = () => {
  const entriesByDay = useNutritionStore((state) => state.entriesByDay)
  const settings = useNutritionStore((state) => state.settings)
  const importState = useNutritionStore((state) => state.importState)
  const knownDates = useMemo(
    () => (Object.keys(entriesByDay) as DayISO[]).sort(),
    [entriesByDay],
  )
  const initialDate = knownDates.at(-1) ?? todayISO()
  const [selectedDate, setSelectedDate] = useState<DayISO>(initialDate)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Data &amp; export</h1>
          <p className="text-sm text-slate-600">
            Export CSV or JSON snapshots, or restore from backups.
          </p>
        </div>
        <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
          Day to export
          <input
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value as DayISO)}
            className="rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </label>
      </div>

      <ExportPanel
        entriesByDay={entriesByDay}
        settings={settings}
        currentDate={selectedDate}
        onImport={importState}
      />
    </div>
  )
}
