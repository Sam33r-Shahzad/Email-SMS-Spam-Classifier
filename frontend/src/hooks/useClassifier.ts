import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, predict } from '../api/client'
import type { PredictResponse } from '../types'

export type ClassifierState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; result: PredictResponse; text: string }
  | { status: 'error'; error: ApiError }

export function useClassifier(onSuccess?: (text: string, result: PredictResponse) => void) {
  const [state, setState] = useState<ClassifierState>({ status: 'idle' })
  const controllerRef = useRef<AbortController | null>(null)
  const onSuccessRef = useRef(onSuccess)

  useEffect(() => {
    onSuccessRef.current = onSuccess
  }, [onSuccess])

  useEffect(() => () => controllerRef.current?.abort(), [])

  const classify = useCallback(async (text: string) => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setState({ status: 'loading' })
    try {
      const result = await predict(text, controller.signal)
      if (controller.signal.aborted) {
        return
      }
      setState({ status: 'success', result, text })
      onSuccessRef.current?.(text, result)
    } catch (error) {
      if (controller.signal.aborted) {
        return
      }
      const apiError =
        error instanceof ApiError ? error : new ApiError(0, 'unknown_error', 'Something went wrong while checking the message.')
      setState({ status: 'error', error: apiError })
    }
  }, [])

  const reset = useCallback(() => {
    controllerRef.current?.abort()
    setState({ status: 'idle' })
  }, [])

  return { state, classify, reset }
}
