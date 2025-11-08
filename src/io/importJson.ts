import { z } from 'zod'
import type { FoodItem, PersistedState, Settings } from '../domain/types'

const dayRegex = /^\d{4}-\d{2}-\d{2}$/

const foodSourceValues = ['manual', 'search', 'vision'] as const
const foodProviderValues = ['mock', 'fdc', 'nutritionix'] as const
const visionProviderValues = ['mock', 'openai', 'replicate'] as const

const macroSchema = z.object({
  protein_g: z.number().min(0),
  carbs_g: z.number().min(0),
  fats_g: z.number().min(0),
})

const foodItemSchema: z.ZodType<FoodItem> = z.object({
  id: z.string(),
  name: z.string(),
  macro: macroSchema,
  kcal: z.number().min(0),
  source: z.enum(foodSourceValues),
  sourceRef: z.string().optional(),
  quantity_g: z.number().min(0).optional(),
  createdAt: z.string(),
  notes: z.string().optional(),
})

const settingsSchema: z.ZodType<Settings> = z.object({
  foodProvider: z.enum(foodProviderValues),
  visionProvider: z.enum(visionProviderValues),
  foodApiKeys: z
    .object({
      fdc: z.string().optional(),
      nutritionixAppId: z.string().optional(),
      nutritionixAppKey: z.string().optional(),
    })
    .default({}),
  visionApiKeys: z
    .object({
      openai: z.string().optional(),
      replicate: z.string().optional(),
    })
    .default({}),
  enableVisionUploads: z.boolean().default(true),
})

const persistedSchema: z.ZodType<PersistedState> = z.object({
  entriesByDay: z.record(
    z
      .string()
      .regex(dayRegex, 'Expected YYYY-MM-DD date'),
    z.array(foodItemSchema),
  ),
  settings: settingsSchema,
})

export const parsePersistedState = (value: unknown): PersistedState =>
  persistedSchema.parse(value)

export const readPersistedStateFromFile = async (
  file: File,
): Promise<PersistedState> => {
  const text = await file.text()
  const parsed = JSON.parse(text)
  return parsePersistedState(parsed)
}

export const createEmptyState = (): PersistedState => ({
  entriesByDay: {},
  settings: {
    foodProvider: 'mock',
    visionProvider: 'mock',
    foodApiKeys: {},
    visionApiKeys: {},
    enableVisionUploads: true,
  },
})
