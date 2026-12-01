import type { ApiError } from './api/client'
import { config } from './config'
import { formatCount } from './format'

export interface ErrorCopy {
  title: string
  detail: string
}

export function describeError(error: ApiError): ErrorCopy {
  switch (error.code) {
    case 'network_error':
      return {
        title: 'The classification server is not responding',
        detail: `Start the backend with python run.py in the backend folder, then try again. Expected at ${config.apiBaseUrl}.`,
      }
    case 'timeout':
      return {
        title: 'The check took too long',
        detail: 'The server did not answer in time. Try again in a moment.',
      }
    case 'model_unavailable':
      return {
        title: 'The model is not loaded',
        detail: 'The server is running but could not load the model files. Check the backend logs.',
      }
    case 'invalid_text':
      return { title: 'Nothing to check', detail: 'Type or paste a message first.' }
    case 'text_too_long':
      return {
        title: 'Message is too long',
        detail: `Shorten it to ${formatCount(config.maxInputChars)} characters or fewer.`,
      }
    default:
      return { title: 'The message could not be checked', detail: error.message }
  }
}
