export type DayISO = `${number}-${number}-${number}`

export interface Macro {
  protein_g: number
  carbs_g: number
  fats_g: number
}

export type MacroTotals = Macro & { kcal: number }

export type FoodSource = 'manual' | 'search' | 'vision'

export interface FoodItem {
  id: string
  name: string
  macro: Macro
  kcal: number
  source: FoodSource
  sourceRef?: string
  quantity_g?: number
  createdAt: string
  notes?: string
}

export interface DayLog {
  date: DayISO
  items: FoodItem[]
}

export type FoodProviderKey = 'mock' | 'fdc' | 'nutritionix'
export type VisionProviderKey = 'mock' | 'openai' | 'replicate'

export interface Settings {
  foodProvider: FoodProviderKey
  visionProvider: VisionProviderKey
  foodApiKeys: {
    fdc?: string
    nutritionixAppId?: string
    nutritionixAppKey?: string
  }
  visionApiKeys: {
    openai?: string
    replicate?: string
  }
  enableVisionUploads: boolean
}

export interface PersistedState {
  entriesByDay: Record<DayISO, FoodItem[]>
  settings: Settings
}

export interface FoodDraft {
  name: string
  macro: Macro
  source: FoodSource
  sourceRef?: string
  quantity_g?: number
  notes?: string
}

export interface MacroGuess extends MacroTotals {
  model: string
  confidence: number
  notes?: string
}

export interface FoodSearchHit {
  id: string
  name: string
  per100g: MacroTotals
  brand?: string
  sourceRef?: string
}
