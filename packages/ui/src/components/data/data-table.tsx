'use client'

import type { ReactNode } from 'react'

import { cx } from '@schoolar/ui/lib/utils'

export interface DataTableColumn<TItem> {
  id: string
  header: ReactNode
  className?: string
  headerClassName?: string
  align?: 'left' | 'center' | 'right'
  cell: (item: TItem) => ReactNode
}

interface DataTableProps<TItem> {
  items: TItem[]
  columns: DataTableColumn<TItem>[]
  getRowId: (item: TItem) => string
  selectedId?: string | null
  onRowClick?: (item: TItem) => void
  emptyState?: ReactNode
  className?: string
}

const alignClass = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
}

export function DataTable<TItem>({
  items,
  columns,
  getRowId,
  selectedId,
  onRowClick,
  emptyState,
  className,
}: DataTableProps<TItem>) {
  return (
    <div className={cx('min-w-0 overflow-hidden bg-background', className)}>
      <div className="max-h-full overflow-auto overscroll-contain">
        <table className="w-full min-w-[1120px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr className="bg-surface-background text-muted-foreground">
              {columns.map(column => (
                <th
                  key={column.id}
                  className={cx(
                    'sticky top-0 z-10 border-b border-border bg-surface-background px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.06em]',
                    'first:pl-4 last:pr-4 lg:first:pl-6 lg:last:pr-6',
                    'border-l first:border-l-0 shadow-[0_1px_0_var(--border)]',
                    alignClass[column.align ?? 'left'],
                    column.headerClassName,
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.length > 0 ? (
              items.map(item => {
                const id = getRowId(item)
                const isSelected = selectedId === id

                return (
                  <tr
                    key={id}
                    data-state={isSelected ? 'active' : 'inactive'}
                    onClick={() => onRowClick?.(item)}
                    className={cx(
                      'group bg-background text-fg outline-none transition-colors',
                      onRowClick && 'cursor-pointer',
                      'hover:bg-surface-background/80 fx-active:bg-(--table-row-selected)',
                    )}
                  >
                    {columns.map(column => (
                      <td
                        key={column.id}
                        className={cx(
                          'border-b border-l border-border px-4 py-3.5 align-middle first:border-l-0 group-last:border-b-0',
                          'first:pl-4 last:pr-4 lg:first:pl-6 lg:last:pr-6',
                          alignClass[column.align ?? 'left'],
                          column.className,
                        )}
                      >
                        {column.cell(item)}
                      </td>
                    ))}
                  </tr>
                )
              })
            ) : (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-12 text-center text-sm text-muted-foreground"
                >
                  {emptyState ?? 'Aucune donnée à afficher.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
