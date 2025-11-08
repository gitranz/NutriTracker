import { useState } from 'react'
import type { FoodItem, Macro } from '../domain/types'
import { FoodFormManual } from './FoodFormManual'
import { roundDisplay } from '../domain/calc'

interface DayListProps {
  items: FoodItem[]
  onEdit: (itemId: string, updates: { name: string; macro: Macro; notes?: string; quantity_g?: number }) => void
  onDelete: (itemId: string) => void
}

const sourceLabels: Record<FoodItem['source'], string> = {
  manual: 'Manual',
  search: 'Search',
  vision: 'Vision assist',
}

export const DayList = ({ items, onEdit, onDelete }: DayListProps) => {
  const [editingId, setEditingId] = useState<string | null>(null)

  if (items.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        No foods tracked for this day yet.
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-md border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200">
        <thead className="bg-slate-50">
          <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <th className="px-4 py-3">Food</th>
            <th className="px-4 py-3">Source</th>
            <th className="px-4 py-3 text-center">Qty (g)</th>
            <th className="px-4 py-3 text-center">Protein</th>
            <th className="px-4 py-3 text-center">Carbs</th>
            <th className="px-4 py-3 text-center">Fats</th>
            <th className="px-4 py-3 text-center">kcal</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
          {items.map((item) => {
            const isEditing = editingId === item.id
            return (
              <tr key={item.id}>
                <td className="px-4 py-3 align-top">
                  <div className="font-semibold text-slate-800">
                    {item.name}
                  </div>
                  {item.notes && (
                    <div className="text-xs text-slate-500">{item.notes}</div>
                  )}
                </td>
                <td className="px-4 py-3 align-top text-xs uppercase text-slate-500">
                  {sourceLabels[item.source] ?? 'Manual'}
                </td>
                <td className="px-4 py-3 text-center align-top">
                  {item.quantity_g !== undefined
                    ? roundDisplay(item.quantity_g)
                    : '—'}
                </td>
                <td className="px-4 py-3 text-center align-top">
                  {roundDisplay(item.macro.protein_g)}
                </td>
                <td className="px-4 py-3 text-center align-top">
                  {roundDisplay(item.macro.carbs_g)}
                </td>
                <td className="px-4 py-3 text-center align-top">
                  {roundDisplay(item.macro.fats_g)}
                </td>
                <td className="px-4 py-3 text-center align-top">
                  {roundDisplay(item.kcal)}
                </td>
                <td className="px-4 py-3 text-right align-top">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(isEditing ? null : item.id)}
                      className="rounded-md border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      {isEditing ? 'Close' : 'Edit'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          window.confirm(
                            `Remove ${item.name}? This cannot be undone.`,
                          )
                        ) {
                          onDelete(item.id)
                        }
                      }}
                      className="rounded-md bg-red-50 px-3 py-1 text-xs font-semibold text-red-600 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                  {isEditing && (
                    <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 p-3">
                      <FoodFormManual
                        initial={{
                          name: item.name,
                          macro: item.macro,
                          quantity_g: item.quantity_g,
                          notes: item.notes,
                          source: item.source,
                          sourceRef: item.sourceRef,
                        }}
                        source={item.source}
                        submitLabel="Save"
                        onSubmit={(draft) => {
                          onEdit(item.id, {
                            name: draft.name,
                            macro: draft.macro,
                            notes: draft.notes,
                            quantity_g: draft.quantity_g,
                          })
                          setEditingId(null)
                        }}
                        onCancel={() => setEditingId(null)}
                      />
                    </div>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
