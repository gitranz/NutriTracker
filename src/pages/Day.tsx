import { useMemo, useState } from 'react'
import { FoodFormManual } from '../components/FoodFormManual'
import { FoodSearch } from '../components/FoodSearch'
import { FoodVisionUpload } from '../components/FoodVisionUpload'
import { DayList } from '../components/DayList'
import { DayTotals } from '../components/DayTotals'
import { sumMacros } from '../domain/calc'
import { useNutritionStore } from '../store/useStore'
import type { DayISO, FoodDraft, Macro } from '../domain/types'
import { todayISO } from '../io/date'
import { useToast } from '../components/ToastProvider'

export const DayPage = () => {
  const toast = useToast()
  const [selectedDate, setSelectedDate] = useState<DayISO>(() => todayISO())
  const [manualPrefill, setManualPrefill] = useState<FoodDraft | undefined>()
  const entriesByDay = useNutritionStore((state) => state.entriesByDay)
  const addFood = useNutritionStore((state) => state.addFood)
  const editFood = useNutritionStore((state) => state.editFood)
  const deleteFood = useNutritionStore((state) => state.deleteFood)
  const settings = useNutritionStore((state) => state.settings)

  const items = entriesByDay[selectedDate] ?? []
  const totals = useMemo(() => sumMacros(items), [items])

  const handleManualSubmit = (draft: FoodDraft) => {
    addFood(selectedDate, draft)
    toast.push(`Added ${draft.name} to ${selectedDate}.`, 'success')
    setManualPrefill(undefined)
  }

  const handleSearchAdd = (draft: FoodDraft) => {
    addFood(selectedDate, draft)
    toast.push(`Added ${draft.name} from search.`, 'success')
  }

  const handlePrefill = (draft: FoodDraft) => {
    setManualPrefill(draft)
    toast.push('Manual form prefilled from photo. Review before saving.', 'info')
  }

  const handleEdit = (id: string, updates: { name: string; macro: Macro; notes?: string; quantity_g?: number }) => {
    editFood(selectedDate, id, {
      name: updates.name,
      macro: updates.macro,
      notes: updates.notes,
      quantity_g: updates.quantity_g,
    })
    toast.push('Entry updated.', 'success')
  }

  const handleDelete = (id: string) => {
    deleteFood(selectedDate, id)
    toast.push('Entry removed.', 'info')
  }

  const handleFallback = (message: string) => {
    toast.push(message, 'error')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Day view</h1>
          <p className="text-sm text-slate-600">
            Track foods, review totals, and edit entries for a specific day.
          </p>
        </div>
        <label className="flex items-center gap-3 text-sm font-medium text-slate-700">
          Date
          <input
            type="date"
            value={selectedDate}
            onChange={(event) =>
              setSelectedDate(event.target.value as DayISO)
            }
            className="rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
          />
        </label>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="text-base font-semibold text-slate-800">
              Add food manually
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Enter macros directly. Calories auto-calculate.
            </p>

            <div className="mt-4">
              <FoodFormManual
                initial={
                  manualPrefill && {
                    name: manualPrefill.name,
                    macro: manualPrefill.macro,
                    quantity_g: manualPrefill.quantity_g,
                    notes: manualPrefill.notes,
                    source: manualPrefill.source,
                    sourceRef: manualPrefill.sourceRef,
                  }
                }
                source={manualPrefill?.source ?? 'manual'}
                submitLabel="Save food"
                onSubmit={handleManualSubmit}
                onCancel={() => setManualPrefill(undefined)}
              />
            </div>
          </div>

          <FoodVisionUpload
            provider={settings.visionProvider}
            settings={settings}
            onPrefill={handlePrefill}
            onError={handleFallback}
          />
        </div>

        <FoodSearch
          provider={settings.foodProvider}
          settings={settings}
          onAdd={handleSearchAdd}
          onFallback={handleFallback}
        />
      </div>

      <div className="space-y-4">
        <DayList items={items} onEdit={handleEdit} onDelete={handleDelete} />
        <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-base font-semibold text-slate-800">
            Day totals
          </h3>
          <p className="text-sm text-slate-600">
            Displayed totals round to whole units; exports keep full precision.
          </p>
          <div className="mt-3">
            <DayTotals totals={totals} />
          </div>
        </div>
      </div>
    </div>
  )
}
