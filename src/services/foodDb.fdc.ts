import type { FoodSearchHit } from '../domain/types'
import type { FoodDb } from './foodDb'

interface FdcFoodDbOptions {
  apiKey?: string
}

interface FdcFood {
  fdcId: number
  description: string
  brandName?: string
  foodNutrients: Array<{
    nutrientId: number
    value: number
    unitName: string
  }>
}

const NUTRIENT_IDS = {
  protein: 1003,
  fats: 1004,
  carbs: 1005,
  kcal: 1008,
} as const

const extractValue = (
  nutrients: FdcFood['foodNutrients'],
  nutrientId: number,
): number => {
  const nutrient = nutrients.find((item) => item.nutrientId === nutrientId)
  if (!nutrient) return 0
  return nutrient.value ?? 0
}

export class FdcFoodDb implements FoodDb {
  private readonly options: FdcFoodDbOptions

  constructor(options: FdcFoodDbOptions) {
    this.options = options
  }

  async search(query: string, limit = 10): Promise<FoodSearchHit[]> {
    if (!this.options.apiKey) {
      throw new Error('FoodData Central requires an API key')
    }

    const url = new URL('https://api.nal.usda.gov/fdc/v1/foods/search')
    url.searchParams.set('query', query)
    url.searchParams.set('pageSize', String(limit))
    url.searchParams.set('pageNumber', '1')
    url.searchParams.set('api_key', this.options.apiKey)

    const response = await fetch(url.toString(), {
      headers: { 'Content-Type': 'application/json' },
    })

    if (!response.ok) {
      const text = await response.text()
      throw new Error(
        `FoodData Central error ${response.status}: ${text.slice(0, 120)}`,
      )
    }

    const data = (await response.json()) as { foods: FdcFood[] }
    return data.foods.map<FoodSearchHit>((food) => {
      const per100g = {
        protein_g: extractValue(food.foodNutrients, NUTRIENT_IDS.protein),
        carbs_g: extractValue(food.foodNutrients, NUTRIENT_IDS.carbs),
        fats_g: extractValue(food.foodNutrients, NUTRIENT_IDS.fats),
        kcal: extractValue(food.foodNutrients, NUTRIENT_IDS.kcal),
      }
      return {
        id: String(food.fdcId),
        name: food.description,
        per100g,
        brand: food.brandName,
        sourceRef: `fdc:${food.fdcId}`,
      }
    })
  }
}
