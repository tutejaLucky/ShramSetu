import { memo, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Skeleton } from './ui/skeleton';
import { Icon } from './icons';
import { cn } from '@/lib/utils';

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Value used for sorting; the column is sortable when given. */
  sort?: (row: T) => string | number;
  className?: string;
  /** Hidden below this breakpoint to keep phones readable. */
  hideBelow?: 'sm' | 'md' | 'lg';
}

interface DataTableProps<T> {
  rows: T[] | undefined;
  columns: Column<T>[];
  rowKey: (row: T) => string;
  loading?: boolean;
  empty?: ReactNode;
  onRowClick?: (row: T) => void;
  pageSize?: number;
  /** Shown as the label for the row's action column (screen readers). */
  actions?: (row: T) => ReactNode;
}

const HIDE = { sm: 'hidden sm:table-cell', md: 'hidden md:table-cell', lg: 'hidden lg:table-cell' };

function DataTableInner<T>({ rows, columns, rowKey, loading, empty, onRowClick, pageSize = 25, actions }: DataTableProps<T>) {
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => {
    if (!rows || !sort) return rows ?? [];
    const col = columns.find((c) => c.key === sort.key);
    if (!col?.sort) return rows;
    const get = col.sort;
    return [...rows].sort((a, b) => {
      const x = get(a); const y = get(b);
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * sort.dir;
    });
  }, [rows, sort, columns]);

  useEffect(() => setPage(0), [rows, sort]);
  const pages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const visible = sorted.slice(page * pageSize, page * pageSize + pageSize);

  if (!loading && rows && !rows.length) return <>{empty}</>;

  return (
    <div>
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn('px-4 py-3 font-semibold first:pl-5', c.hideBelow && HIDE[c.hideBelow], c.className)}
                  aria-sort={sort?.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
                  {c.sort ? (
                    <button type="button" className="inline-flex items-center gap-1 uppercase hover:text-foreground"
                      onClick={() => setSort((s) => (s?.key === c.key ? (s.dir === 1 ? { key: c.key, dir: -1 } : null) : { key: c.key, dir: 1 }))}>
                      {c.header}
                      <Icon name={sort?.key === c.key && sort.dir === -1 ? 'ArrowDownward' : 'ArrowUpward'} size={14}
                        className={sort?.key === c.key ? 'opacity-100' : 'opacity-30'} />
                    </button>
                  ) : c.header}
                </th>
              ))}
              {actions && <th className="w-12 px-2"><span className="sr-only">Actions</span></th>}
            </tr>
          </thead>
          <tbody className="divide-y">
            {loading && !rows?.length
              ? Array.from({ length: 6 }, (_, i) => (
                <tr key={i}>
                  {columns.map((c, j) => (
                    <td key={c.key} className={cn('px-4 py-4 first:pl-5', c.hideBelow && HIDE[c.hideBelow])}>
                      <Skeleton className={cn('h-4', j === 0 ? 'w-40' : 'w-20')} />
                    </td>
                  ))}
                  {actions && <td />}
                </tr>
              ))
              : visible.map((r) => (
                <tr key={rowKey(r)} onClick={onRowClick ? () => onRowClick(r) : undefined}
                  className={cn('transition-colors', onRowClick && 'cursor-pointer hover:bg-accent/50')}>
                  {columns.map((c) => (
                    <td key={c.key} className={cn('px-4 py-3 align-middle first:pl-5', c.hideBelow && HIDE[c.hideBelow], c.className)}>{c.cell(r)}</td>
                  ))}
                  {actions && <td className="px-2 text-right" onClick={(e) => e.stopPropagation()}>{actions(r)}</td>}
                </tr>
              ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="flex items-center justify-between gap-3 border-t px-5 py-3 text-sm text-muted-foreground">
          <span className="tabular-nums">{page * pageSize + 1}–{Math.min(sorted.length, (page + 1) * pageSize)} of {sorted.length}</span>
          <div className="flex gap-1">
            <button type="button" disabled={page === 0} onClick={() => setPage((p) => p - 1)} aria-label="Previous page"
              className="rounded-full p-1.5 hover:bg-accent disabled:opacity-30"><Icon name="ChevronLeft" /></button>
            <button type="button" disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)} aria-label="Next page"
              className="rounded-full p-1.5 hover:bg-accent disabled:opacity-30"><Icon name="ChevronRight" /></button>
          </div>
        </div>
      )}
    </div>
  );
}

export const DataTable = memo(DataTableInner) as typeof DataTableInner;
