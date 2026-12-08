import type { ReactNode } from 'react'
import { AlertCircle, Inbox, LoaderCircle } from 'lucide-react'

import type { QueryState } from '../hooks/useApiQuery'

interface RequestFeedbackProps {
  kind: 'loading' | 'empty' | 'error' | 'idle'
  message?: string
  onRetry?: () => void
}

export function RequestFeedback({
  kind,
  message,
  onRetry,
}: RequestFeedbackProps) {
  const content = {
    loading: {
      title: 'Memuat data',
      description: 'Mengambil data dari server.',
      icon: LoaderCircle,
    },
    empty: {
      title: 'Data tidak tersedia',
      description: 'Tidak ada data untuk pilihan ini.',
      icon: Inbox,
    },
    error: {
      title: 'Gagal memuat data',
      description: 'Terjadi kesalahan saat mengakses API.',
      icon: AlertCircle,
    },
    idle: {
      title: 'Belum ada data',
      description: 'Pilih parameter untuk menampilkan data.',
      icon: Inbox,
    },
  }

  const current = content[kind]
  const Icon = current.icon

  return (
    <div
      role={kind === 'error' ? 'alert' : 'status'}
      className="flex min-h-36 flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background/50 px-4 py-8 text-center"
    >
      <Icon
        size={24}
        aria-hidden="true"
        className={
          kind === 'loading'
            ? 'animate-spin text-primary'
            : kind === 'error'
              ? 'text-danger'
              : 'text-muted-foreground'
        }
      />

      <p className="mt-3 text-sm font-medium">
        {current.title}
      </p>

      <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
        {message ?? current.description}
      </p>

      {kind === 'error' && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded-lg border border-border bg-card px-4 py-2 text-xs font-medium hover:bg-muted"
        >
          Coba lagi
        </button>
      )}
    </div>
  )
}

interface QueryViewProps<T> {
  state: QueryState<T>
  retry: () => void
  idleMessage?: string
  children: (data: T) => ReactNode
}

export function QueryView<T>({
  state,
  retry,
  idleMessage,
  children,
}: QueryViewProps<T>) {
  if (state.status === 'success') {
    return <>{children(state.data)}</>
  }

  if (state.status === 'error') {
    return (
      <RequestFeedback
        kind="error"
        message={state.message}
        onRetry={retry}
      />
    )
  }

  return (
    <RequestFeedback
      kind={state.status}
      message={
        state.status === 'idle' ? idleMessage : undefined
      }
    />
  )
}