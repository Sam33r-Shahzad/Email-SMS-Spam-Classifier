import { config } from '../config'
import type { ApiErrorBody, ApiErrorCode, HealthResponse, PredictResponse } from '../types'

export class ApiError extends Error {
  readonly status: number
  readonly code: ApiErrorCode

  constructor(status: number, code: ApiErrorCode, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

const KNOWN_CODES: ReadonlySet<string> = new Set<ApiErrorCode>([
  'invalid_json',
  'invalid_text',
  'text_too_long',
  'method_not_allowed',
  'not_found',
  'model_unavailable',
  'internal_error',
])

function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== 'object' || value === null || !('error' in value)) {
    return false
  }
  const error = (value as { error: unknown }).error
  return (
    typeof error === 'object' &&
    error !== null &&
    typeof (error as { code?: unknown }).code === 'string' &&
    typeof (error as { message?: unknown }).message === 'string'
  )
}

async function parseJson(response: Response): Promise<unknown> {
  try {
    return await response.json()
  } catch {
    return null
  }
}

function toApiError(status: number, body: unknown): ApiError {
  if (isApiErrorBody(body)) {
    const code = KNOWN_CODES.has(body.error.code) ? (body.error.code as ApiErrorCode) : 'unknown_error'
    return new ApiError(status, code, body.error.message)
  }
  if (status === 503) {
    return new ApiError(status, 'model_unavailable', 'The classification model is not available.')
  }
  return new ApiError(status, 'unknown_error', `Request failed with status ${status}.`)
}

async function request<T>(path: string, init: RequestInit = {}, signal?: AbortSignal): Promise<T> {
  const timeoutSignal = AbortSignal.timeout(config.requestTimeoutMs)
  const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal

  let response: Response
  try {
    response = await fetch(`${config.apiBaseUrl}${path}`, {
      ...init,
      headers: { Accept: 'application/json', ...init.headers },
      signal: combinedSignal,
    })
  } catch (error) {
    if (timeoutSignal.aborted) {
      throw new ApiError(0, 'timeout', 'The server took too long to respond.')
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    throw new ApiError(0, 'network_error', 'Unable to reach the classification server.')
  }

  const body = await parseJson(response)
  if (!response.ok) {
    throw toApiError(response.status, body)
  }
  return body as T
}

export async function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
  try {
    return await request<HealthResponse>('/api/health', {}, signal)
  } catch (error) {
    if (error instanceof ApiError && error.status === 503) {
      return { status: 'unavailable', model_loaded: false, error: error.message }
    }
    throw error
  }
}

export function predict(text: string, signal?: AbortSignal): Promise<PredictResponse> {
  return request<PredictResponse>(
    '/api/predict',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    },
    signal,
  )
}
