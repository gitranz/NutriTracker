import type { FoodSearchHit } from '../domain/types'
import type { FoodDb } from './foodDb'

interface MockFoodRecord {
  id: string
  name: string
  per100g: {
    protein_g: number
    carbs_g: number
    fats_g: number
    kcal: number
  }
  tags?: string[]
  brand?: string
}

export class MockFoodDb implements FoodDb {
  private cache: MockFoodRecord[] | null = null

  private async load(): Promise<MockFoodRecord[]> {
    if (this.cache) return this.cache
    const response = await fetch(
      `${import.meta.env.BASE_URL ?? ''}mock/foods.json`,
    )
    if (!response.ok) {
      throw new Error('Unable to load mock foods catalog')
    }
    const data = (await response.json()) as MockFoodRecord[]
    this.cache = data
    return data
  }

  async search(query: string, limit = 10): Promise<FoodSearchHit[]> {
    const lower = query.trim().toLowerCase()
    if (!lower) return []
    const records = await this.load()
    return records
      .filter((record) => {
        const haystack = [record.name, ...(record.tags ?? [])]
          .join(' ')
          .toLowerCase()
        return haystack.includes(lower)
      })
      .slice(0, limit)
      .map((record) => ({
        id: record.id,
        name: record.name,
        per100g: record.per100g,
        brand: record.brand,
        sourceRef: `mock:${record.id}`,
      }))
  }
}
