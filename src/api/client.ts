type QueryValue = string | number | boolean | null | undefined

type QueryParams = Record<string, QueryValue>

interface RequestOptions {
  method?: 'GET' | 'POST' | 'DELETE'
  query?: QueryParams
  body?: unknown
  signal?: AbortSignal
}

export class ApiError extends Error {
  readonly status: number
  readonly payload: unknown

  constructor(
    message: string,
    status: number,
    payload: unknown,
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function getErrorMessage(
  payload: unknown,
  status: number,
): string {
  if (isRecord(payload)) {
    // Custom backend error envelope
    if (
      isRecord(payload.error) &&
      typeof payload.error.message === 'string'
    ) {
      return payload.error.message
    }

    // Standard FastAPI error
    if (typeof payload.detail === 'string') {
      return payload.detail
    }

    // FastAPI validation errors
    if (Array.isArray(payload.detail)) {
      const messages = payload.detail
        .map((item: unknown) =>
          isRecord(item) && typeof item.msg === 'string'
            ? item.msg
            : null,
        )
        .filter(Boolean)

      if (messages.length > 0) {
        return messages.join('; ')
      }
    }
  }

  return `Permintaan API gagal (HTTP ${status}).`
}

function buildUrl(
  path: string,
  query?: QueryParams,
): URL {
  const baseUrl = import.meta.env.VITE_API_BASE_URL
    ?.trim()
    .replace(/\/+$/, '')

  if (!baseUrl) {
    throw new Error(
      'VITE_API_BASE_URL belum dikonfigurasi.',
    )
  }

  const url = new URL(`${baseUrl}${path}`)

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value))
      }
    }
  }

  return url
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const url = buildUrl(path, options.query)

  const headers = new Headers({
    Accept: 'application/json',
  })

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response

  try {
    response = await fetch(url, {
      method: options.method ?? 'GET',
      headers,
      body:
        options.body !== undefined
          ? JSON.stringify(options.body)
          : undefined,
      signal: options.signal,
    })
  } catch (error) {
    if (options.signal?.aborted) {
      throw error
    }

    throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi dan pastikan backend berjalan.',
        { cause: error },
    )
  }

  let payload: unknown

  try {
    payload = await response.json()
  } catch (error) {
    if (options.signal?.aborted) {
      throw error
    }

    if (response.ok) {
      throw new Error('Respons API bukan JSON yang valid.',
        { cause: error },
      )
    }
  }

  if (!response.ok) {
    throw new ApiError(
      getErrorMessage(payload, response.status),
      response.status,
      payload,
    )
  }

  return payload as T
}