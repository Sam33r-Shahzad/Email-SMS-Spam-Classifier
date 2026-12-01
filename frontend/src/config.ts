const DEFAULT_API_BASE_URL = 'http://127.0.0.1:5001'

export const config = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL).replace(/\/+$/, ''),
  maxInputChars: 10000,
  historyLimit: 20,
  requestTimeoutMs: 15000,
} as const
