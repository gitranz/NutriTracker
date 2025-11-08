import { useState } from 'react'
import type { ChangeEvent } from 'react'
import type {
  DayISO,
  FoodItem,
  PersistedState,
  Settings,
} from '../domain/types'
import {
  buildCsvFilename,
  entriesToCsv,
  flattenEntries,
} from '../io/exportCsv'
import { buildJsonFilename, stateToJson } from '../io/exportJson'
import { triggerFileDownload } from '../io/download'
import { useToast } from './ToastProvider'
import { readPersistedStateFromFile } from '../io/importJson'

interface ExportPanelProps {
  entriesByDay: Record<DayISO, FoodItem[]>
  settings: Settings
  currentDate: DayISO
  onImport: (state: PersistedState) => void
}

export const ExportPanel = ({
  entriesByDay,
  settings,
  currentDate,
  onImport,
}: ExportPanelProps) => {
  const toast = useToast()
  const [rangeFrom, setRangeFrom] = useState<DayISO | ''>('')
  const [rangeTo, setRangeTo] = useState<DayISO | ''>('')

  const handleExportDay = async () => {
    const flat = flattenEntries(entriesByDay, { dates: [currentDate] })
    if (flat.length === 0) {
      toast.push('No foods tracked for the selected day.', 'info')
      return
    }
    const csv = entriesToCsv(flat)
    await triggerFileDownload(
      new Blob([csv], { type: 'text/csv' }),
      buildCsvFilename(`day-${currentDate}`),
    )
    toast.push('Day exported to CSV.', 'success')
  }

  const handleExportRange = async () => {
    const filter =
      rangeFrom || rangeTo
        ? {
            from: rangeFrom || undefined,
            to: rangeTo || undefined,
          }
        : undefined
    const flat = flattenEntries(entriesByDay, filter)
    if (flat.length === 0) {
      toast.push('No entries within selected range.', 'info')
      return
    }
    const csv = entriesToCsv(flat)
    await triggerFileDownload(
      new Blob([csv], { type: 'text/csv' }),
      buildCsvFilename('range'),
    )
    toast.push('Range exported to CSV.', 'success')
  }

  const handleExportAllJson = async () => {
    const json = stateToJson({
      entriesByDay,
      settings,
    })
    await triggerFileDownload(
      new Blob([json], { type: 'application/json' }),
      buildJsonFilename('backup'),
    )
    toast.push('Full backup saved.', 'success')
  }

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const state = await readPersistedStateFromFile(file)
      onImport(state)
      toast.push('Import complete. Entries merged.', 'success')
    } catch (error) {
      console.error('import failed', error)
      toast.push(
        error instanceof Error ? error.message : 'Import failed',
        'error',
      )
    } finally {
      event.target.value = ''
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="text-base font-semibold text-slate-800">
          Export current day
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Download the selected day as CSV with the required schema.
        </p>
        <button
          type="button"
          onClick={handleExportDay}
          className="mt-3 rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-blue-600"
        >
          Export {currentDate} (CSV)
        </button>
      </div>

      <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="text-base font-semibold text-slate-800">
          Export date range
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Leave fields blank to include all dates. Range export always produces
          CSV.
        </p>
        <div className="mt-3 flex flex-wrap items-end gap-3">
          <label className="flex flex-col text-sm font-medium text-slate-700">
            From
            <input
              type="date"
              value={rangeFrom}
              onChange={(event) =>
                setRangeFrom(event.target.value as DayISO | '')
              }
              className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </label>
          <label className="flex flex-col text-sm font-medium text-slate-700">
            To
            <input
              type="date"
              value={rangeTo}
              onChange={(event) =>
                setRangeTo(event.target.value as DayISO | '')
              }
              className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
            />
          </label>
          <button
            type="button"
            onClick={handleExportRange}
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            Export range (CSV)
          </button>
        </div>
      </div>

      <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
        <h3 className="text-base font-semibold text-slate-800">
          Backup &amp; restore
        </h3>
        <p className="mt-1 text-sm text-slate-600">
          Export all data (entries and settings) as JSON. Use restore to merge
          with existing entries; new IDs are preserved.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportAllJson}
            className="rounded-md bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900"
          >
            Backup JSON
          </button>
          <label className="text-sm font-medium text-slate-700">
            <span className="mr-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
              Restore JSON…
            </span>
            <input
              type="file"
              accept="application/json"
              className="hidden"
              onChange={handleImport}
            />
          </label>
        </div>
      </div>
    </div>
  )
}
