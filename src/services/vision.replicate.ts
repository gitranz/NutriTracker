import type { MacroGuess } from '../domain/types'
import type { Vision } from './vision'

interface ReplicateOptions {
  apiToken?: string
  model?: string
}

/**
 * Placeholder for integrating Replicate-hosted vision models.
 */
export class ReplicateVision implements Vision {
  private readonly options: ReplicateOptions

  constructor(options: ReplicateOptions) {
    this.options = options
  }

  async estimateMacros(file: File): Promise<MacroGuess> {
    if (!this.options.apiToken) {
      throw new Error('Replicate requires an API token')
    }

    const model =
      this.options.model ?? 'your-org/food-macro-estimator:latest'

    // Example invocation. Adjust the endpoint and payload according to the
    // chosen model's API contract.
    /*
    const formData = new FormData()
    formData.append('file', file)

    const response = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        Authorization: `Token ${this.options.apiToken}`,
      },
      body: formData,
    })

    if (!response.ok) {
      const text = await response.text()
      throw new Error(
        `Replicate error ${response.status}: ${text.slice(0, 120)}`,
      )
    }

    const payload = await response.json()
    const parsed = payload.output as {
      protein_g: number
      carbs_g: number
      fats_g: number
      kcal?: number
      confidence?: number
    }
    */

    void file
    throw new Error(
      `Replicate integration placeholder for model "${model}". Please implement API call before enabling.`,
    )
  }
}
