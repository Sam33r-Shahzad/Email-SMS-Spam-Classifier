export type Label = 'spam' | 'ham'

export interface IndicativeWord {
  token: string
  score: number
}

export interface PredictResponse {
  label: Label
  is_spam: boolean
  confidence: number
  spam_probability: number
  top_words: IndicativeWord[]
  processed_text: string
}

export interface HealthResponse {
  status: 'ok' | 'unavailable'
  model_loaded: boolean
  error?: string
}

export type ApiErrorCode =
  | 'invalid_json'
  | 'invalid_text'
  | 'text_too_long'
  | 'method_not_allowed'
  | 'not_found'
  | 'model_unavailable'
  | 'internal_error'
  | 'network_error'
  | 'timeout'
  | 'unknown_error'

export interface ApiErrorBody {
  error: {
    code: string
    message: string
  }
}

export interface HistoryEntry {
  id: string
  text: string
  label: Label
  confidence: number
  createdAt: string
}
