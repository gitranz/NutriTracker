import { useMemo, useState } from 'react'
import type { ChangeEvent } from 'react'
import type {
  FoodDraft,
  Settings,
  VisionProviderKey,
} from '../domain/types'
import { resolveVision } from '../services/vision'
import { roundDisplay } from '../domain/calc'

interface FoodVisionUploadProps {
  provider: VisionProviderKey
  settings: Settings
  onPrefill: (draft: FoodDraft) => void
  onError?: (message: string) => void
}

export const FoodVisionUpload = ({
  provider,
  settings,
  onPrefill,
  onError,
}: FoodVisionUploadProps) => {
  const [guess, setGuess] = useState<{
    filename: string
    macros: FoodDraft
    confidence: number
    model: string
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const description = useMemo(() => {
    switch (provider) {
      case 'openai':
        return 'OpenAI Vision (requires API key)'
      case 'replicate':
        return 'Replicate vision (requires API token)'
      default:
        return 'Mock estimator (offline)'
    }
  }, [provider])

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setLoading(true)
    setError(null)

    try {
      const { vision } = resolveVision(provider, settings)
      const result = await vision.estimateMacros(file)
      const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ')
      const draft: FoodDraft = {
        name: baseName.length > 0 ? baseName : 'Meal from photo',
        macro: {
          protein_g: result.protein_g,
          carbs_g: result.carbs_g,
          fats_g: result.fats_g,
        },
        source: 'vision',
        sourceRef: `${result.model}`,
        notes: `Vision estimate (${result.model}) confidence ${Math.round(result.confidence * 100)}%. ${result.notes ?? ''}`,
      }
      setGuess({
        filename: file.name,
        macros: draft,
        confidence: result.confidence,
        model: result.model,
      })
      onPrefill(draft)
    } catch (cause) {
      console.error('vision estimate failed', cause)
      const message =
        cause instanceof Error
          ? cause.message
          : 'Vision provider failed to estimate macros'
      setError(message)
      onError?.(message)
    } finally {
      setLoading(false)
      event.target.value = ''
    }
  }

  return (
    <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-800">
            Estimate from photo
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            Upload a meal photo to prefill the manual form. Always review before
            saving.
          </p>
        </div>
        <span className="text-xs uppercase tracking-wide text-slate-500">
          {description}
        </span>
      </div>
      <div className="mt-3">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={loading || !settings.enableVisionUploads}
        />
        {!settings.enableVisionUploads && (
          <p className="mt-2 text-xs text-slate-500">
            Vision uploads disabled in Settings.
          </p>
        )}
      </div>
      {loading && (
        <div className="mt-3 text-sm text-slate-500">Estimating macros…</div>
      )}
      {error && (
        <div className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}
      {guess && (
        <div className="mt-3 rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
          <div className="font-semibold">
            Prefilled from {guess.filename} ({Math.round(guess.confidence * 100)}
            % confidence)
          </div>
          <div className="mt-1">
            P {roundDisplay(guess.macros.macro.protein_g)}g · C{' '}
            {roundDisplay(guess.macros.macro.carbs_g)}g · F{' '}
            {roundDisplay(guess.macros.macro.fats_g)}g
          </div>
          <div className="text-xs text-slate-500">
            Source: {guess.model}. Edit the manual form before saving.
          </div>
        </div>
      )}
    </div>
  )
}
