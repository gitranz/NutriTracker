import type { FoodSearchHit } from '../domain/types'
import type { FoodDb } from './foodDb'

interface NutritionixOptions {
  appId?: string
  appKey?: string
}

interface NutritionixItem {
  food_name: string
  brand_name?: string
  serving_qty: number
  serving_unit: string
  serving_weight_grams: number | null
  nf_calories: number | null
  nf_total_fat: number | null
  nf_total_carbohydrate: number | null
  nf_protein: number | null
  nix_item_id?: string
}

export class NutritionixFoodDb implements FoodDb {
  private readonly options: NutritionixOptions

  constructor(options: NutritionixOptions) {
    this.options = options
  }

  async search(query: string, limit = 10): Promise<FoodSearchHit[]> {
    const { appId, appKey } = this.options
    if (!appId || !appKey) {
      throw new Error('Nutritionix requires App ID and App Key')
    }

    const response = await fetch(
      'https://trackapi.nutritionix.com/v2/search/instant',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-app-id': appId,
          'x-app-key': appKey,
        },
        body: JSON.stringify({
          query,
          detailed: true,
          common: true,
          branded: true,
        }),
      },
    )

    if (!response.ok) {
      const text = await response.text()
      throw new Error(
        `Nutritionix error ${response.status}: ${text.slice(0, 120)}`,
      )
    }

    const data = (await response.json()) as {
      common: NutritionixItem[]
      branded: NutritionixItem[]
    }
    const items = [...data.common, ...data.branded].slice(0, limit)

    return items.map<FoodSearchHit>((item) => {
      const weight = item.serving_weight_grams ?? 100
      const weightFactor = weight > 0 ? 100 / weight : 1
      return {
        id: item.nix_item_id ?? `${item.food_name}-${item.serving_unit}`,
        name: item.food_name,
        per100g: {
          protein_g: (item.nf_protein ?? 0) * weightFactor,
          carbs_g: (item.nf_total_carbohydrate ?? 0) * weightFactor,
          fats_g: (item.nf_total_fat ?? 0) * weightFactor,
          kcal: (item.nf_calories ?? 0) * weightFactor,
        },
        brand: item.brand_name,
        sourceRef: item.nix_item_id
          ? `nutritionix:${item.nix_item_id}`
          : undefined,
      }
    })
  }
}
