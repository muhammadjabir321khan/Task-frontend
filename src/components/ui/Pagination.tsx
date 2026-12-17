import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import type { PaginationMeta } from '@/types/api'
import { cn } from '@/lib/utils'

interface PaginationProps {
  meta: PaginationMeta
  onPageChange: (page: number) => void
  disabled?: boolean
}

/** Page numbers with ellipses, e.g. 1 … 4 5 6 … 12 */
function pages(current: number, last: number): (number | 'gap')[] {
  const set = new Set([1, last, current - 1, current, current + 1].filter((p) => p >= 1 && p <= last))
  const sorted = [...set].sort((a, b) => a - b)
  return sorted.flatMap((page, i) => (i > 0 && page - sorted[i - 1] > 1 ? (['gap', page] as const) : [page]))
}

export function Pagination({ meta, onPageChange, disabled = false }: PaginationProps) {
  const { current_page: current, last_page: last, from, to, total } = meta

  return (
    <nav className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 sm:flex-row" aria-label="Pagination">
      <p className="text-sm text-slate-500">
        {total === 0 ? 'No results' : (
          <>
            Showing <span className="font-medium text-slate-700">{from}</span>–<span className="font-medium text-slate-700">{to}</span> of{' '}
            <span className="font-medium text-slate-700">{total}</span>
          </>
        )}
      </p>
      {last > 1 && (
        <div className="flex items-center gap-1">
          <PageButton label="Previous page" disabled={disabled || current <= 1} onClick={() => onPageChange(current - 1)}>
            <ChevronLeft className="size-4" />
          </PageButton>
          {pages(current, last).map((page, i) =>
            page === 'gap' ? (
              <span key={`gap-${i}`} className="px-1.5 text-sm text-slate-400">…</span>
            ) : (
              <PageButton
                key={page}
                label={`Page ${page}`}
                active={page === current}
                disabled={disabled}
                onClick={() => onPageChange(page)}
              >
                {page}
              </PageButton>
            ),
          )}
          <PageButton label="Next page" disabled={disabled || current >= last} onClick={() => onPageChange(current + 1)}>
            <ChevronRight className="size-4" />
          </PageButton>
        </div>
      )}
    </nav>
  )
}

function PageButton({ label, active, disabled, onClick, children }: { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-current={active ? 'page' : undefined}
      disabled={disabled || active}
      onClick={onClick}
      className={cn(
        'inline-flex h-8 min-w-8 items-center justify-center rounded-md px-2 text-sm font-medium transition-colors',
        active ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:hover:bg-transparent',
      )}
    >
      {children}
    </button>
  )
}
