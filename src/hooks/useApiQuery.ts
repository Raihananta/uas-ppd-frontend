import { useEffect, useState } from 'react'

type QueryRequest<T> = (signal: AbortSignal) => Promise<T>

type QueryResult<T> =
  | { status: 'success'; data: T }
  | { status: 'error'; message: string }

export type QueryState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | QueryResult<T>

export function useApiQuery<T>(
  request: QueryRequest<T> | null,
) {
  const [attempt, setAttempt] = useState(0)

  const [result, setResult] = useState<{
    request: QueryRequest<T>
    attempt: number
    state: QueryResult<T>
  } | null>(null)

  useEffect(() => {
    if (!request) {
      return
    }

    const controller = new AbortController()

    request(controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setResult({
            request,
            attempt,
            state: { status: 'success', data },
          })
        }
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setResult({
            request,
            attempt,
            state: {
              status: 'error',
              message:
                error instanceof Error
                  ? error.message
                  : 'Gagal mengambil data.',
            },
          })
        }
      })

    return () => {
      controller.abort()
    }
  }, [request, attempt])

  let state: QueryState<T>

  if (!request) {
    state = { status: 'idle' }
  } else if (
    result?.request === request &&
    result.attempt === attempt
  ) {
    state = result.state
  } else {
    state = { status: 'loading' }
  }

  return {
    state,
    retry: () => setAttempt((previous) => previous + 1),
  }
}