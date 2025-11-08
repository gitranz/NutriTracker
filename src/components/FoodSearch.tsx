import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import type {
  FoodDraft,
  FoodProviderKey,
  FoodSearchHit,
  Settings,
} from '../domain/types'
import { resolveFoodDb } from '../services/foodDb'
import { kcalFrom, roundDisplay } from '../domain/calc'

const debounceDelayMs = 350

const defaultQuantity = 100

const computeFromQuantity = (
  hit: FoodSearchHit,
  quantity: number,
): FoodDraft => {
  const factor = quantity / 100
  const macro = {
    protein_g: hit.per100g.protein_g * factor,
    carbs_g: hit.per100g.carbs_g * factor,
    fats_g: hit.per100g.fats_g * factor,
  }
  return {
    name: hit.name,
    macro,
    source: 'search',
    sourceRef: hit.sourceRef,
    quantity_g: quantity,
  }
}

interface FoodSearchProps {
  provider: FoodProviderKey
  settings: Settings
  onAdd: (draft: FoodDraft) => void
  onFallback?: (message: string) => void
}

export const FoodSearch = ({
  provider,
  settings,
  onAdd,
  onFallback,
}: FoodSearchProps) => {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<FoodSearchHit[]>([])
  const [error, setError] = useState<string | null>(null)
  const [effectiveProvider, setEffectiveProvider] =
    useState<FoodProviderKey>(provider)
  const [quantities, setQuantities] = useState<Record<string, number>>({})

  useEffect(() => {
    setEffectiveProvider(provider)
    setResults([])
    setError(null)
  }, [provider])

  useEffect(() => {
    if (!query.trim()) {
      setResults([])
      return
    }

    setLoading(true)
    setError(null)
    const timeout = window.setTimeout(() => {
      const { db } = resolveFoodDb(effectiveProvider, settings)
      db.search(query.trim(), 10)
        .then((hits) => {
          setResults(hits)
          setError(null)
          if (hits.length === 0 && effectiveProvider !== 'mock') {
            onFallback?.(
              'No matches returned. Try switching to the mock catalog in Settings.',
            )
          }
        })
        .catch((cause) => {
          console.error('food search error', cause)
          const message =
            cause instanceof Error ? cause.message : 'Search failed'
          setError(message)
          if (effectiveProvider !== 'mock') {
            onFallback?.(
              `${message}. Falling back to offline mock catalog.`,
            )
            setEffectiveProvider('mock')
          }
        })
        .finally(() => {
          setLoading(false)
        })
    }, debounceDelayMs)

    return () => {
      window.clearTimeout(timeout)
    }
  }, [query, effectiveProvider, settings, onFallback])

  const handleQuantityChange = useCallback(
    (id: string, value: string) => {
      const parsed = Number.parseFloat(value)
      setQuantities((prev) => ({
        ...prev,
        [id]: Number.isFinite(parsed) && parsed >= 0 ? parsed : 0,
      }))
    },
    [],
  )

  const handleAdd = useCallback(
    (hit: FoodSearchHit, event: FormEvent<HTMLFormElement>) => {
      event.preventDefault()
      const quantity = quantities[hit.id] ?? defaultQuantity
      if (quantity <= 0) {
        setError('Quantity must be greater than zero')
        return
      }
      onAdd(computeFromQuantity(hit, quantity))
      setQuantities((prev) => ({ ...prev, [hit.id]: defaultQuantity }))
    },
    [quantities, onAdd],
  )

  const providerLabel = useMemo(() => {
    switch (effectiveProvider) {
      case 'fdc':
        return 'FoodData Central'
      case 'nutritionix':
        return 'Nutritionix'
      default:
        return 'Mock catalog'
    }
  }, [effectiveProvider])

  return (
    <div className="space-y-4 rounded-md border border-slate-200 bg-white p-4 shadow-sm">
      <div>
        <div className="flex items-center justify-between">
          <h3 className="text-base font-semibold text-slate-800">
            Search database
          </h3>
          <span className="text-xs uppercase tracking-wide text-slate-500">
            {providerLabel}
          </span>
        </div>
        <p className="mt-1 text-sm text-slate-600">
          Search foods and add macros per quantity. Defaults to per 100g.
        </p>
      </div>

      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search foods (e.g. chicken breast)"
        className="w-full rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
      />
      {loading && (
        <div className="text-sm text-slate-500">Searching…</div>
      )}
      {error && (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
      {results.length > 0 && (
        <div className="space-y-3">
          {results.map((hit) => {
            const quantity = quantities[hit.id] ?? defaultQuantity
            const draft = computeFromQuantity(hit, quantity)
            return (
              <form
                key={hit.id}
                onSubmit={(event) => handleAdd(hit, event)}
                className="rounded-md border border-slate-200 p-3 hover:bg-slate-50"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="text-sm font-semibold text-slate-800">
                      {hit.name}
                    </div>
                    <div className="text-xs text-slate-500">
                      Per 100g: P {roundDisplay(hit.per100g.protein_g)}g · C{' '}
                      {roundDisplay(hit.per100g.carbs_g)}g · F{' '}
                      {roundDisplay(hit.per100g.fats_g)}g ·{' '}
                      {roundDisplay(hit.per100g.kcal)} kcal
                    </div>
                    {hit.brand && (
                      <div className="text-xs text-slate-400">
                        {hit.brand}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={quantity}
                      onChange={(event) =>
                        handleQuantityChange(hit.id, event.target.value)
                      }
                      className="w-24 rounded-md border border-slate-300 px-2 py-1 text-sm focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                    />
                    <span className="text-xs text-slate-500">grams</span>
                    <button
                      type="submit"
                      className="rounded-md bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                    >
                      Add
                    </button>
                  </div>
                </div>
                <div className="mt-2 text-xs text-slate-600">
                  Add as: P {roundDisplay(draft.macro.protein_g)}g · C{' '}
                  {roundDisplay(draft.macro.carbs_g)}g · F{' '}
                  {roundDisplay(draft.macro.fats_g)}g ·{' '}
                  {roundDisplay(kcalFrom(draft.macro))} kcal
                </div>
              </form>
            )
          })}
        </div>
      )}
      {!loading && query && results.length === 0 && !error && (
        <div className="text-sm text-slate-500">No matches found.</div>
      )}
    </div>
  )
}
