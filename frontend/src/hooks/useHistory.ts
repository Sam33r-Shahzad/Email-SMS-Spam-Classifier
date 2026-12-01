import { useCallback, useState } from 'react'
import { config } from '../config'
import type { HistoryEntry, PredictResponse } from '../types'

const STORAGE_KEY = 'spam-check-history'

function isHistoryEntry(value: unknown): value is HistoryEntry {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const entry = value as Record<string, unknown>
  return (
    typeof entry.id === 'string' &&
    typeof entry.text === 'string' &&
    (entry.label === 'spam' || entry.label === 'ham') &&
    typeof entry.confidence === 'number' &&
    typeof entry.createdAt === 'string'
  )
}

function readHistory(): HistoryEntry[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isHistoryEntry).slice(0, config.historyLimit) : []
  } catch {
    return []
  }
}

function writeHistory(entries: HistoryEntry[]) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch {
    return
  }
}

function createId() {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function useHistory() {
  const [entries, setEntries] = useState<HistoryEntry[]>(readHistory)

  const add = useCallback((text: string, result: PredictResponse) => {
    setEntries((current) => {
      const entry: HistoryEntry = {
        id: createId(),
        text,
        label: result.label,
        confidence: result.confidence,
        createdAt: new Date().toISOString(),
      }
      const next = [entry, ...current].slice(0, config.historyLimit)
      writeHistory(next)
      return next
    })
  }, [])

  const clear = useCallback(() => {
    writeHistory([])
    setEntries([])
  }, [])

  return { entries, add, clear }
}
