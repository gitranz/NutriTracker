import type { FoodProviderKey, Settings } from '../domain/types'
import { MockFoodDb } from './foodDb.mock'
import { FdcFoodDb } from './foodDb.fdc'
import { NutritionixFoodDb } from './foodDb.nutritionix'

export interface FoodDb {
  search: (query: string, limit?: number) => Promise<
    Array<{
      id: string
      name: string
      per100g: {
        protein_g: number
        carbs_g: number
        fats_g: number
        kcal: number
      }
      brand?: string
      sourceRef?: string
    }>
  >
}

export interface FoodDbResolution {
  db: FoodDb
  provider: FoodProviderKey
  description: string
}

export const resolveFoodDb = (
  provider: FoodProviderKey,
  settings: Settings,
): FoodDbResolution => {
  switch (provider) {
    case 'mock':
      return {
        db: new MockFoodDb(),
        provider,
        description: 'Offline mock catalog',
      }
    case 'fdc':
      return {
        db: new FdcFoodDb({ apiKey: settings.foodApiKeys.fdc }),
        provider,
        description: 'USDA FoodData Central',
      }
    case 'nutritionix':
      return {
        db: new NutritionixFoodDb({
          appId: settings.foodApiKeys.nutritionixAppId,
          appKey: settings.foodApiKeys.nutritionixAppKey,
        }),
        provider,
        description: 'Nutritionix Instant Search',
      }
    default:
      return {
        db: new MockFoodDb(),
        provider: 'mock',
        description: 'Offline mock catalog',
      }
  }
}
