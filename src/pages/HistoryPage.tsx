import { useMemo, useState } from 'react'
import { Link } from 'react-router'

import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Info,
  RefreshCw,
  Trash2,
} from 'lucide-react'

import {
  getCountries,
  getPredictionHistory,
} from '../api/services'

import type {
  PredictionHistoryItem,
  PredictionHistoryListResponse,
  PredictionHistoryQuery,
} from '../api/types'

import PageHeader from '../components/PageHeader'

import {
  Panel,
  SelectField,
} from '../components/DashboardUI'

import {
  QueryView,
  RequestFeedback,
} from '../components/RequestFeedback'

import {
  DeleteHistoryDialog,
  HistoryDetailDialog,
} from '../components/history/HistoryDialogs'

import RiskBadge from '../components/RiskBadge'

import { useApiQuery } from '../hooks/useApiQuery'

import {
  formatMonth,
  formatNumber,
  formatPercent,
} from '../lib/formatters'

import {
  formatHistoryTime,
  getHistoryModelLabel,
  getInputModeLabel,
} from '../lib/history'

type HistoryModel = NonNullable<
  PredictionHistoryQuery['model_requested']
>

type HistoryRisk = NonNullable<
  PredictionHistoryQuery['risk_category']
>

interface HistoryFilters {
  country: string
  model: HistoryModel | ''
  risk: HistoryRisk | ''
  limit: number
  offset: number
}

type ActiveDialog =
  | {
      type: 'detail'
      predictionId: string
    }
  | {
      type: 'delete'
      item: PredictionHistoryItem
    }
  | null

const initialFilters: HistoryFilters = {
  country: '',
  model: '',
  risk: '',
  limit: 20,
  offset: 0,
}

const historyModelOptions = [
  {
    value: '',
    label: 'Semua riwayat model',
  },
  {
    value: 'lr',
    label: 'Linear Regression',
  },
  {
    value: 'rf',
    label: 'Random Forest',
  },
  {
    value: 'mlp',
    label: 'Multilayer Perceptron (MLP)',
  },
  {
    value: 'all',
    label: 'Perbandingan 3 Model',
  },
]

const riskOptions = [
  {
    value: '',
    label: 'Semua kategori risiko',
  },
  {
    value: 'Rendah',
    label: 'Normal (Rendah)',
  },
  {
    value: 'Sedang',
    label: 'Waspada (Sedang)',
  },
  {
    value: 'Tinggi',
    label: 'Risiko Tinggi',
  },
]

const pageSizeOptions = [10, 20, 50, 100]
  .map((limit) => ({
    value: String(limit),
    label: `${limit} riwayat`,
  }))

const tableHeadClass =
  'px-4 py-3 text-left font-medium whitespace-nowrap'

const tableCellClass =
  'px-4 py-4 align-middle'

const paginationButtonClass =
  'inline-flex items-center justify-center gap-1 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40'

function loadCountries(signal: AbortSignal) {
  return getCountries(
    { sort_by: 'name', order: 'asc' },
    signal,
  )
}

// History table

interface HistoryTableProps {
  data: PredictionHistoryListResponse
  onPageChange: (offset: number) => void
  onDetail: (item: PredictionHistoryItem) => void
  onDelete: (item: PredictionHistoryItem) => void
}

function HistoryTable({
  data,
  onPageChange,
  onDetail,
  onDelete,
}: HistoryTableProps) {
  const { items, pagination } = data

  const currentPage =
    Math.floor(
      pagination.offset / pagination.limit,
    ) + 1

  const totalPages = Math.max(
    1,
    Math.ceil(
      pagination.total / pagination.limit,
    ),
  )

  const firstItem =
    items.length > 0
      ? pagination.offset + 1
      : 0

  const lastItem =
    items.length > 0
      ? Math.min(
          pagination.offset + items.length,
          pagination.total,
        )
      : 0

  return (
    <>
      {items.length === 0 ? (
        <div>
          <RequestFeedback
            kind="empty"
            message="Tidak ada riwayat prediksi yang tersedia untuk halaman atau filter ini."
          />

          {pagination.offset === 0 && (
            <div className="mt-4 flex justify-center">
              <Link
                to="/prediction"
                className="rounded-lg border border-primary/30 px-4 py-2.5 text-sm font-medium text-primary hover:bg-primary/5"
              >
                Buka Simulasi Prediksi
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1020px] text-left text-xs">
            <thead className="border-b border-border bg-muted/60 text-muted-foreground">
              <tr>
                <th
                  scope="col"
                  className={tableHeadClass}
                >
                  Waktu Simulasi
                </th>

                <th
                  scope="col"
                  className={tableHeadClass}
                >
                  Negara
                </th>

                <th
                  scope="col"
                  className={tableHeadClass}
                >
                  Model
                </th>

                <th
                  scope="col"
                  className={tableHeadClass}
                >
                  Bulan Target
                </th>

                <th
                  scope="col"
                  className={`${tableHeadClass} text-right`}
                >
                  Prediksi Close
                </th>

                <th
                  scope="col"
                  className={`${tableHeadClass} text-right`}
                >
                  Perubahan
                </th>

                <th
                  scope="col"
                  className={tableHeadClass}
                >
                  Risiko
                </th>

                <th
                  scope="col"
                  className={`${tableHeadClass} text-right`}
                >
                  Aksi
                </th>
              </tr>
            </thead>

            <tbody>
              {items.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-border transition-colors last:border-b-0 hover:bg-muted/30"
                >
                  <td className={tableCellClass}>
                    <p className="font-medium">
                      {formatHistoryTime(
                        item.created_at,
                      )}
                    </p>

                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {getInputModeLabel(
                        item.input_mode,
                      )}
                    </p>
                  </td>

                  <td className={`${tableCellClass} font-medium`}>
                    {item.country}
                  </td>

                  <td className={tableCellClass}>
                    <p className="font-medium">
                      {getHistoryModelLabel(
                        item.model_requested,
                      )}
                    </p>

                    {item.model_requested ===
                      'all' && (
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        Utama:{' '}
                        {getHistoryModelLabel(
                          item.primary_model,
                        )}
                      </p>
                    )}
                  </td>

                  <td className={`${tableCellClass} whitespace-nowrap`}>
                    {formatMonth(
                      item.target_date,
                    )}
                  </td>

                  <td className={`${tableCellClass} text-right font-medium tabular-nums`}>
                    {formatNumber(
                      item.close_next_pred,
                      4,
                    )}
                  </td>

                  <td className={`${tableCellClass} text-right tabular-nums`}>
                    {formatPercent(
                      item.pred_pct_change,
                      4,
                    )}
                  </td>

                  <td className={tableCellClass}>
                    <RiskBadge
                      category={
                        item.risk_category
                      }
                      label={item.risk_label_ui}
                    />
                  </td>

                  <td className={tableCellClass}>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        aria-label={`Lihat detail prediksi ${item.country}`}
                        title="Lihat detail"
                        onClick={() =>
                          onDetail(item)
                        }
                        className="inline-flex size-9 items-center justify-center rounded-lg border border-primary/20 bg-primary/5 text-primary hover:bg-primary/10"
                      >
                        <Eye
                          size={16}
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        aria-label={`Hapus riwayat prediksi ${item.country}`}
                        title="Hapus riwayat"
                        onClick={() =>
                          onDelete(item)
                        }
                        className="inline-flex size-9 items-center justify-center rounded-lg border border-danger/20 bg-danger-soft text-danger hover:bg-danger/10"
                      >
                        <Trash2
                          size={16}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <div className="text-xs leading-relaxed text-muted-foreground">
          <p>
            Menampilkan{' '}
            <strong className="text-foreground">
              {formatNumber(firstItem, 0)}
              {'–'}
              {formatNumber(lastItem, 0)}
            </strong>
            {' dari '}
            {formatNumber(
              pagination.total,
              0,
            )}
            {' riwayat'}
          </p>

          <p className="mt-1">
            Halaman {currentPage} dari{' '}
            {totalPages}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={
              pagination.offset === 0
            }
            onClick={() =>
              onPageChange(
                Math.max(
                  0,
                  pagination.offset -
                    pagination.limit,
                ),
              )
            }
            className={paginationButtonClass}
          >
            <ChevronLeft
              size={15}
              aria-hidden="true"
            />

            Sebelumnya
          </button>

          <button
            type="button"
            disabled={!pagination.has_more}
            onClick={() =>
              onPageChange(
                pagination.offset +
                  pagination.limit,
              )
            }
            className={paginationButtonClass}
          >
            Selanjutnya

            <ChevronRight
              size={15}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {items.length === 0 &&
        pagination.offset > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            Halaman ini sudah kosong. Gunakan
            tombol Sebelumnya untuk melihat
            riwayat pada halaman sebelumnya.
          </p>
        )}
    </>
  )
}

// History page

export default function HistoryPage() {
  const [filters, setFilters] =
    useState<HistoryFilters>(initialFilters)

  const [activeDialog, setActiveDialog] =
    useState<ActiveDialog>(null)

  const [notice, setNotice] =
    useState<string | null>(null)

  const countriesQuery =
    useApiQuery(loadCountries)

  const countryOptions = [
    {
      value: '',
      label: 'Semua negara',
    },
    ...(
      countriesQuery.state.status === 'success'
        ? countriesQuery.state.data.countries.map(
            (country) => ({
              value: country.country,
              label: country.country,
            }),
          )
        : []
    ),
  ]

  const historyRequest = useMemo(
    () => (signal: AbortSignal) =>
      getPredictionHistory(
        {
          ...(filters.country
            ? { country: filters.country }
            : {}),
          ...(filters.model
            ? {
                model_requested:
                  filters.model,
              }
            : {}),
          ...(filters.risk
            ? {
                risk_category: filters.risk,
              }
            : {}),
          limit: filters.limit,
          offset: filters.offset,
        },
        signal,
      ),
    [filters],
  )

  const historyQuery =
    useApiQuery(historyRequest)

  function updateFilters(
    next: Partial<
      Omit<HistoryFilters, 'offset'>
    >,
  ) {
    setFilters((previous) => ({
      ...previous,
      ...next,
      offset: 0,
    }))

    setNotice(null)
  }

  function changePage(offset: number) {
    setFilters((previous) => ({
      ...previous,
      offset,
    }))

    setNotice(null)
  }

  function resetFilters() {
    setFilters(initialFilters)
    setNotice(null)
  }

  function refreshHistory() {
    setNotice(null)
    historyQuery.retry()
  }

  function handleDeleteSuccess() {
    setActiveDialog(null)

    setNotice(
      'Riwayat prediksi berhasil dihapus dari backend.',
    )

    const state = historyQuery.state

    // Move back if the last record on a
    // non-first page was deleted.
    if (
      state.status === 'success' &&
      state.data.items.length === 1 &&
      state.data.pagination.offset > 0
    ) {
      const { offset, limit } =
        state.data.pagination

      setFilters((previous) => ({
        ...previous,
        offset: Math.max(
          0,
          offset - limit,
        ),
      }))
    } else {
      // Refresh using the same filters.
      historyQuery.retry()
    }
  }

  return (
    <>
      <PageHeader
        title="Riwayat Prediksi"
        description="Tinjau hasil simulasi, lihat detail prediksi, dan kelola riwayat yang tersimpan pada backend."
      />

      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
          <Info
            size={17}
            className="mt-0.5 shrink-0 text-primary"
            aria-hidden="true"
          />

          <p className="text-xs leading-relaxed text-primary sm:text-sm">
            Riwayat hanya berisi hasil prediksi
            yang disimpan melalui backend.
            Membuka detail tidak menjalankan
            ulang model machine learning.
          </p>
        </div>

        {/* History filters */}

        <Panel
          title="Filter Riwayat"
          description="Pilih kriteria untuk menampilkan riwayat prediksi."
        >
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <SelectField
              label="Negara"
              value={filters.country}
              options={countryOptions}
              disabled={
                countriesQuery.state.status !==
                'success'
              }
              onChange={(value) =>
                updateFilters({
                  country: value,
                })
              }
            />

            <SelectField
              label="Model"
              value={filters.model}
              options={historyModelOptions}
              onChange={(value) =>
                updateFilters({
                  model:
                    value as HistoryFilters['model'],
                })
              }
            />

            <SelectField
              label="Kategori risiko"
              value={filters.risk}
              options={riskOptions}
              onChange={(value) =>
                updateFilters({
                  risk:
                    value as HistoryFilters['risk'],
                })
              }
            />

            <SelectField
              label="Item per halaman"
              value={String(filters.limit)}
              options={pageSizeOptions}
              onChange={(value) =>
                updateFilters({
                  limit: Number(value),
                })
              }
            />
          </div>

          {countriesQuery.state.status ===
            'error' && (
            <div className="mt-3 rounded-lg bg-danger-soft p-3 text-xs text-danger">
              Daftar negara gagal dimuat.

              <button
                type="button"
                onClick={
                  countriesQuery.retry
                }
                className="ml-2 font-semibold underline"
              >
                Coba lagi
              </button>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Filter diterapkan pada data
              riwayat yang diambil dari backend.
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted"
            >
              Reset filter
            </button>
          </div>
        </Panel>

        {/* Deletion success feedback */}

        {notice && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 rounded-lg border border-success/20 bg-success-soft px-4 py-3 text-sm text-success"
          >
            <p>{notice}</p>

            <button
              type="button"
              onClick={() => setNotice(null)}
              className="shrink-0 text-xs font-medium underline"
            >
              Tutup
            </button>
          </div>
        )}

        {/* History list */}

        <Panel
          title="Daftar Riwayat Prediksi"
          description="Hasil simulasi yang tersedia pada penyimpanan backend."
          action={
            <button
              type="button"
              onClick={refreshHistory}
              disabled={
                historyQuery.state.status ===
                'loading'
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium hover:bg-muted disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                aria-hidden="true"
                className={
                  historyQuery.state.status ===
                  'loading'
                    ? 'animate-spin'
                    : ''
                }
              />

              Muat ulang
            </button>
          }
        >
          <QueryView
            state={historyQuery.state}
            retry={historyQuery.retry}
          >
            {(data) => (
              <HistoryTable
                data={data}
                onPageChange={changePage}
                onDetail={(item) =>
                  setActiveDialog({
                    type: 'detail',
                    predictionId: item.id,
                  })
                }
                onDelete={(item) =>
                  setActiveDialog({
                    type: 'delete',
                    item,
                  })
                }
              />
            )}
          </QueryView>
        </Panel>

        <footer className="pb-2 text-xs leading-relaxed text-muted-foreground">
          Seluruh riwayat prediksi dikelola oleh
          backend. Frontend tidak menyimpan
          salinan riwayat pada database lokal
          atau localStorage.
        </footer>
      </div>

      {/* Detail and deletion dialogs */}

      {activeDialog?.type === 'detail' && (
        <HistoryDetailDialog
          key={activeDialog.predictionId}
          predictionId={
            activeDialog.predictionId
          }
          onClose={() =>
            setActiveDialog(null)
          }
        />
      )}

      {activeDialog?.type === 'delete' && (
        <DeleteHistoryDialog
          key={activeDialog.item.id}
          item={activeDialog.item}
          onClose={() =>
            setActiveDialog(null)
          }
          onDeleted={handleDeleteSuccess}
        />
      )}
    </>
  )
}