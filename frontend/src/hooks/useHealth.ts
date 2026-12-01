import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, getHealth } from '../api/client'

export type HealthStatus = 'checking' | 'ok' | 'model_unavailable' | 'unreachable'

async function fetchHealthStatus(signal: AbortSignal): Promise<HealthStatus | null> {
  try {
    const health = await getHealth(signal)
    return health.model_loaded ? 'ok' : 'model_unavailable'
  } catch (error) {
    if (signal.aborted) {
      return null
    }
    return error instanceof ApiError && error.code === 'model_unavailable' ? 'model_unavailable' : 'unreachable'
  }
}

export function useHealth() {
  const [status, setStatus] = useState<HealthStatus>('checking')
  const controllerRef = useRef<AbortController | null>(null)

  const run = useCallback(() => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    fetchHealthStatus(controller.signal).then((next) => {
      if (next) {
        setStatus(next)
      }
    })
  }, [])

  useEffect(() => {
    run()
    return () => controllerRef.current?.abort()
  }, [run])

  const recheck = useCallback(() => {
    setStatus('checking')
    run()
  }, [run])

  return { status, recheck }
}
