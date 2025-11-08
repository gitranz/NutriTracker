import type { MacroGuess } from '../domain/types'
import type { Vision } from './vision'

interface OpenAIVisionOptions {
  apiKey?: string
  model?: string
}

/**
 * Placeholder integration for OpenAI Vision style models.
 * The actual API contract may change; treat this file as a starting point.
 */
export class OpenAIVision implements Vision {
  private readonly options: OpenAIVisionOptions

  constructor(options: OpenAIVisionOptions) {
    this.options = options
  }

  async estimateMacros(file: File): Promise<MacroGuess> {
    if (!this.options.apiKey) {
      throw new Error('OpenAI Vision requires an API key')
    }

    void file

    const model = this.options.model ?? 'gpt-4.1-mini'

    // Example request: uncomment and adjust when enabling.
    /*
    const formData = new FormData()
    formData.append(
      'input',
      JSON.stringify({
        prompt:
          'Estimate protein_g, carbs_g, fats_g, and kcal per serving for the meal in the uploaded image. Respond as JSON.',
      }),
    )
    formData.append('image', file)

    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.options.apiKey}`,
      },
      body: formData,
    })

    if (!response.ok) {
      const text = await response.text()
      throw new Error(
        `OpenAI Vision error ${response.status}: ${text.slice(0, 120)}`,
      )
    }

    const payload = await response.json()
    // Expecting JSON text in payload output; adjust based on actual API.
    const jsonText = payload.output?.[0]?.content ?? '{}'
    const parsed = JSON.parse(jsonText) as {
      protein_g: number
      carbs_g: number
      fats_g: number
      kcal?: number
    }
    */

    throw new Error(
      `OpenAI Vision integration placeholder for model "${model}". Please implement and enable manually.`,
    )
  }
}
