import type { MacroGuess, Settings, VisionProviderKey } from '../domain/types'
import { MockVision } from './vision.mock'
import { OpenAIVision } from './vision.openai'
import { ReplicateVision } from './vision.replicate'

export interface Vision {
  estimateMacros: (file: File) => Promise<MacroGuess>
}

export interface VisionResolution {
  vision: Vision
  provider: VisionProviderKey
  description: string
}

export const resolveVision = (
  provider: VisionProviderKey,
  settings: Settings,
): VisionResolution => {
  switch (provider) {
    case 'openai':
      return {
        vision: new OpenAIVision({
          apiKey: settings.visionApiKeys.openai,
        }),
        provider,
        description: 'OpenAI vision (requires API key)',
      }
    case 'replicate':
      return {
        vision: new ReplicateVision({
          apiToken: settings.visionApiKeys.replicate,
        }),
        provider,
        description: 'Replicate vision (requires API token)',
      }
    default:
      return {
        vision: new MockVision(),
        provider: 'mock',
        description: 'Offline mock estimator',
      }
  }
}
