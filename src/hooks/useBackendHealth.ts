import { useEffect, useState } from 'react'

import { getHealth } from '../api/services'
import type { HealthResponse } from '../api/types'

export type BackendHealthState =
  | {
      status: 'checking'
    }
  | {
      status: 'online' | 'degraded'
      data: HealthResponse
    }
  | {
      status: 'offline'
      message: string
    }

export function useBackendHealth() {
  const [state, setState] = useState<BackendHealthState>({
    status: 'checking',
  })

  useEffect(() => {
    const controller = new AbortController()

    getHealth(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) {
          return
        }

        const modelsReady = ['lr', 'rf', 'mlp'].every(
          (model) => data.models_loaded.includes(model),
        )

        const healthy =
          data.status === 'ok' &&
          data.database_connected === true &&
          modelsReady

        setState({
          status: healthy ? 'online' : 'degraded',
          data,
        })
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return
        }

        setState({
          status: 'offline',
          message:
            error instanceof Error
              ? error.message
              : 'Backend tidak dapat diakses.',
        })
      })

    return () => {
      controller.abort()
    }
  }, [])

  return state
}