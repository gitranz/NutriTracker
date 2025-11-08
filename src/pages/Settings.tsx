import type { ChangeEvent } from 'react'
import { useNutritionStore } from '../store/useStore'
import type {
  FoodProviderKey,
  Settings,
  VisionProviderKey,
} from '../domain/types'
import { useToast } from '../components/ToastProvider'
import type { ToastContextValue } from '../components/ToastProvider'

const foodProviderOptions: Array<{ value: FoodProviderKey; label: string }> = [
  { value: 'mock', label: 'Mock catalog (offline)' },
  { value: 'fdc', label: 'FoodData Central (USDA)' },
  { value: 'nutritionix', label: 'Nutritionix Instant' },
]

const visionProviderOptions: Array<{ value: VisionProviderKey; label: string }> =
  [
    { value: 'mock', label: 'Mock estimator (offline)' },
    { value: 'openai', label: 'OpenAI vision' },
    { value: 'replicate', label: 'Replicate vision' },
  ]

const hintStyles = 'text-xs text-slate-500'

const handleSettingChange = <K extends keyof Settings>(
  settings: Settings,
  onChange: (settings: Settings) => void,
  field: K,
  value: Settings[K],
  toast: ToastContextValue,
) => {
  const next = { ...settings, [field]: value }
  onChange(next)
  toast.push('Settings updated.', 'success')
}

export const SettingsPage = () => {
  const toast = useToast()
  const settings = useNutritionStore((state) => state.settings)
  const setSettings = useNutritionStore((state) => state.setSettings)

  const handleFoodProviderChange = (event: ChangeEvent<HTMLSelectElement>) => {
    handleSettingChange(
      settings,
      setSettings,
      'foodProvider',
      event.target.value as FoodProviderKey,
      toast,
    )
  }

  const handleVisionProviderChange = (
    event: ChangeEvent<HTMLSelectElement>,
  ) => {
    handleSettingChange(
      settings,
      setSettings,
      'visionProvider',
      event.target.value as VisionProviderKey,
      toast,
    )
  }

  const updateFoodKey = (field: keyof Settings['foodApiKeys'], value: string) => {
    setSettings({
      ...settings,
      foodApiKeys: {
        ...settings.foodApiKeys,
        [field]: value || undefined,
      },
    })
  }

  const updateVisionKey = (
    field: keyof Settings['visionApiKeys'],
    value: string,
  ) => {
    setSettings({
      ...settings,
      visionApiKeys: {
        ...settings.visionApiKeys,
        [field]: value || undefined,
      },
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-600">
          Choose data providers and configure optional API keys. Keys are saved
          locally in IndexedDB.
        </p>
      </div>

      <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">Food database</h2>
        <p className="mt-1 text-sm text-slate-600">
          Switch to a live provider when API keys are available. The mock
          catalog works offline and is bundled with the app.
        </p>
        <label className="mt-3 flex flex-col text-sm font-medium text-slate-700">
          Provider
          <select
            value={settings.foodProvider}
            onChange={handleFoodProviderChange}
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
          >
            {foodProviderOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        {settings.foodProvider === 'fdc' && (
          <div className="mt-3 space-y-1">
            <label className="flex flex-col text-sm font-medium text-slate-700">
              USDA API key
              <input
                type="text"
                value={settings.foodApiKeys.fdc ?? ''}
                onChange={(event) => updateFoodKey('fdc', event.target.value)}
                placeholder="Required for FoodData Central search"
                className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </label>
            <p className={hintStyles}>
              Obtain a key from https://fdc.nal.usda.gov/api-key-signup.html
            </p>
          </div>
        )}
        {settings.foodProvider === 'nutritionix' && (
          <div className="mt-3 space-y-2">
            <label className="flex flex-col text-sm font-medium text-slate-700">
              App ID
              <input
                type="text"
                value={settings.foodApiKeys.nutritionixAppId ?? ''}
                onChange={(event) =>
                  updateFoodKey('nutritionixAppId', event.target.value)
                }
                placeholder="Nutritionix App ID"
                className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </label>
            <label className="flex flex-col text-sm font-medium text-slate-700">
              App Key
              <input
                type="password"
                value={settings.foodApiKeys.nutritionixAppKey ?? ''}
                onChange={(event) =>
                  updateFoodKey('nutritionixAppKey', event.target.value)
                }
                placeholder="Nutritionix App Key"
                className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </label>
            <p className={hintStyles}>
              Keys stay on this device. Nutritionix enforces strict rate limits.
            </p>
          </div>
        )}
      </div>

      <div className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">Vision provider</h2>
        <p className="mt-1 text-sm text-slate-600">
          Uploads remain local unless you opt-in with a provider and supply API
          credentials.
        </p>
        <label className="mt-3 flex flex-col text-sm font-medium text-slate-700">
          Provider
          <select
            value={settings.visionProvider}
            onChange={handleVisionProviderChange}
            className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
          >
            {visionProviderOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="mt-3 flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            checked={settings.enableVisionUploads}
            onChange={(event) =>
              setSettings({
                ...settings,
                enableVisionUploads: event.target.checked,
              })
            }
          />
          Enable uploads for this device
        </label>
        {settings.visionProvider === 'openai' && (
          <div className="mt-3 space-y-1">
            <label className="flex flex-col text-sm font-medium text-slate-700">
              OpenAI API key
              <input
                type="password"
                value={settings.visionApiKeys.openai ?? ''}
                onChange={(event) =>
                  updateVisionKey('openai', event.target.value)
                }
                placeholder="sk-..."
                className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </label>
            <p className={hintStyles}>
              Review OpenAI’s usage policies. Network calls happen client-side.
            </p>
          </div>
        )}
        {settings.visionProvider === 'replicate' && (
          <div className="mt-3 space-y-1">
            <label className="flex flex-col text-sm font-medium text-slate-700">
              Replicate token
              <input
                type="password"
                value={settings.visionApiKeys.replicate ?? ''}
                onChange={(event) =>
                  updateVisionKey('replicate', event.target.value)
                }
                placeholder="r8_xxx"
                className="mt-1 rounded-md border border-slate-300 px-3 py-2 text-base shadow-sm focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand"
              />
            </label>
            <p className={hintStyles}>
              Calls are disabled until you implement the API call in
              `vision.replicate.ts`.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
