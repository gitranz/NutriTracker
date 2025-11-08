import type { MacroGuess } from '../domain/types'
import type { Vision } from './vision'

const randomInRange = (min: number, max: number): number =>
  Math.random() * (max - min) + min

const normalizeGuess = (guess: MacroGuess): MacroGuess => {
  const positive = {
    protein_g: Math.max(0, guess.protein_g),
    carbs_g: Math.max(0, guess.carbs_g),
    fats_g: Math.max(0, guess.fats_g),
  }
  const kcal = Math.round(4 * positive.protein_g + 4 * positive.carbs_g + 9 * positive.fats_g)
  return {
    ...guess,
    ...positive,
    kcal,
  }
}

export class MockVision implements Vision {
  async estimateMacros(file: File): Promise<MacroGuess> {
    // Use file size as a seed hint so identical uploads give similar results.
    const sizeFactor = Math.log10(file.size + 10)
    const guess = normalizeGuess({
      protein_g: randomInRange(10, 45) / sizeFactor,
      carbs_g: randomInRange(20, 70) / sizeFactor,
      fats_g: randomInRange(5, 30) / sizeFactor,
      kcal: 0,
      model: 'mock:v1',
      confidence: 0.25,
      notes:
        'Mock estimate only. Adjust values manually before saving.',
    })
    return guess
  }
}
