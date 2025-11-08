import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { z } from 'zod'
import type { FoodDraft, FoodSource, Macro } from '../domain/types'
import { kcalFrom } from '../domain/calc'

const baseSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  protein_g: z.coerce.number().min(0, 'Protein must be ≥ 0'),
  carbs_g: z.coerce.number().min(0, 'Carbs must be ≥ 0'),
  fats_g: z.coerce.number().min(0, 'Fats must be ≥ 0'),
  quantity_g: z
    .union([z.coerce.number().min(0, 'Quantity must be ≥ 0'), z.literal('')])
    .optional(),
  notes: z.string().optional(),
})

type FormState = {
  name: string
  protein_g: string
  carbs_g: string
  fats_g: string
  quantity_g: string
  notes: string
}

const emptyState: FormState = {
  name: '',
  protein_g: '0',
  carbs_g: '0',
  fats_g: '0',
  quantity_g: '',
  notes: '',
}

const parseQuantity = (value: string): number | undefined =>
  value ? Number.parseFloat(value) : undefined

export interface FoodFormManualProps {
  initial?: {
    name?: string
    macro?: Macro
    quantity_g?: number
    source?: FoodSource
    sourceRef?: string
    notes?: string
  }
  source: FoodSource
  submitLabel?: string
  onSubmit: (draft: FoodDraft) => void
  onCancel?: () => void
  disabled?: boolean
}

export const FoodFormManual = ({
  initial,
  source,
  submitLabel = 'Add food',
  onSubmit,
  onCancel,
  disabled,
}: FoodFormManualProps) => {
  const [values, setValues] = useState<FormState>(() => {
    if (!initial) return emptyState
    return {
      name: initial.name ?? '',
      protein_g: `${initial.macro?.protein_g ?? 0}`,
      carbs_g: `${initial.macro?.carbs_g ?? 0}`,
      fats_g: `${initial.macro?.fats_g ?? 0}`,
      quantity_g:
        initial.quantity_g !== undefined ? `${initial.quantity_g}` : '',
      notes: initial.notes ?? '',
    }
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!initial) {
      setValues(emptyState)
      setErrors({})
      return
    }
    setValues({
      name: initial.name ?? '',
      protein_g: `${initial.macro?.protein_g ?? 0}`,
      carbs_g: `${initial.macro?.carbs_g ?? 0}`,
      fats_g: `${initial.macro?.fats_g ?? 0}`,
      quantity_g:
        initial.quantity_g !== undefined ? `${initial.quantity_g}` : '',
      notes: initial.notes ?? '',
    })
    setErrors({})
  }, [initial])

  const macro = useMemo<Macro>(
    () => ({
      protein_g: Number.parseFloat(values.protein_g || '0') || 0,
      carbs_g: Number.parseFloat(values.carbs_g || '0') || 0,
      fats_g: Number.parseFloat(values.fats_g || '0') || 0,
    }),
    [values.protein_g, values.carbs_g, values.fats_g],
  )

  const kcal = useMemo(() => Math.round(kcalFrom(macro)), [macro])

  const handleChange =
    (field: keyof FormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setValues((prev) => ({
        ...prev,
        [field]: event.target.value,
      }))
    }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsed = baseSchema.safeParse({
      name: values.name,
      protein_g: values.protein_g,
      carbs_g: values.carbs_g,
      fats_g: values.fats_g,
      quantity_g: values.quantity_g,
      notes: values.notes,
    })

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {}
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (typeof field === 'string' && !nextErrors[field]) {
          nextErrors[field] = issue.message
        }
      })
      setErrors(nextErrors)
      return
    }

    const data = parsed.data
    const macroValues: Macro = {
      protein_g: data.protein_g,
      carbs_g: data.carbs_g,
      fats_g: data.fats_g,
    }

    const quantityValue =
      typeof data.quantity_g === 'number'
        ? Number(Number(data.quantity_g).toFixed(2))
        : parseQuantity(values.quantity_g)

    const draft: FoodDraft = {
      name: data.name,
      macro: macroValues,
      source: initial?.source ?? source,
      sourceRef: initial?.sourceRef,
      quantity_g: quantityValue,
      notes: data.notes?.trim() ? data.notes : undefined,
    }

    onSubmit(draft)
    setValues(emptyState)
    setErrors({})
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="flex flex-col text-sm font-medium text-slate-700">
          Food name
          <input
            type="text"
            value={values.name}
            onChange={handleChange('name')}
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
            placeholder="e.g. Oatmeal with berries"
            disabled={disabled}
            required
          />
          {errors.name && (
            <span className="mt-1 text-xs text-red-600">{errors.name}</span>
          )}
        </label>
        <label className="flex flex-col text-sm font-medium text-slate-700">
          Quantity (g)
          <input
            type="number"
            min={0}
            step={1}
            value={values.quantity_g}
            onChange={handleChange('quantity_g')}
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
            placeholder="Optional"
            disabled={disabled}
          />
          {errors.quantity_g && (
            <span className="mt-1 text-xs text-red-600">
              {errors.quantity_g}
            </span>
          )}
        </label>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <label className="flex flex-col text-sm font-medium text-slate-700">
          Protein (g)
          <input
            type="number"
            min={0}
            step={0.1}
            value={values.protein_g}
            onChange={handleChange('protein_g')}
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
            disabled={disabled}
          />
          {errors.protein_g && (
            <span className="mt-1 text-xs text-red-600">
              {errors.protein_g}
            </span>
          )}
        </label>
        <label className="flex flex-col text-sm font-medium text-slate-700">
          Carbs (g)
          <input
            type="number"
            min={0}
            step={0.1}
            value={values.carbs_g}
            onChange={handleChange('carbs_g')}
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
            disabled={disabled}
          />
          {errors.carbs_g && (
            <span className="mt-1 text-xs text-red-600">{errors.carbs_g}</span>
          )}
        </label>
        <label className="flex flex-col text-sm font-medium text-slate-700">
          Fats (g)
          <input
            type="number"
            min={0}
            step={0.1}
            value={values.fats_g}
            onChange={handleChange('fats_g')}
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
            disabled={disabled}
          />
          {errors.fats_g && (
            <span className="mt-1 text-xs text-red-600">{errors.fats_g}</span>
          )}
        </label>
      </div>

      <div>
        <label className="flex flex-col text-sm font-medium text-slate-700">
          Notes
          <textarea
            value={values.notes}
            onChange={handleChange('notes')}
            className="mt-1 min-h-[70px] rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
            placeholder="Optional notes or adjustments"
            disabled={disabled}
          />
        </label>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-600">
          Estimated kcal: <span className="font-semibold">{kcal}</span>
        </div>
        <div className="flex gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="rounded-md bg-brand px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-600"
            disabled={disabled}
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </form>
  )
}
