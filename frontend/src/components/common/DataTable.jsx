import EmptyState from './EmptyState';
import { Inbox, AlertCircle } from 'lucide-react';

/* Replaces: src/components/common/DataTable.jsx

   A thin, opinionated wrapper around the `.table` styles from index.css.
   Pages that need bespoke cell markup (Dashboard's "recent entries") keep
   writing raw <table> — reach for this one for the common case: a list of
   records with column defs and no special layout.

   @param columns   [{ key, header, align?: 'right', render?: (row) => node }]
   @param rows
   @param keyField  Row property used as the React key. Default 'id'.
   @param loading   Shows skeleton rows sized to `columns`.
   @param error     Error message string; shows an error EmptyState instead of rows.
   @param emptyIcon, emptyTitle, emptyDescription, emptyAction
   @param onRowClick */
export default function DataTable({
  columns,
  rows,
  keyField = 'id',
  loading = false,
  error = null,
  emptyIcon = Inbox,
  emptyTitle = 'Nothing here yet',
  emptyDescription,
  emptyAction,
  onRowClick,
}) {
  const showEmpty = !loading && !error && (!rows || rows.length === 0);

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} scope="col" className={col.align === 'right' ? 'num-col' : undefined}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading &&
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={`skeleton-${i}`}>
                {columns.map((col) => (
                  <td key={col.key}>
                    <span className="skeleton" style={{ width: '70%', height: 13, display: 'block' }} />
                  </td>
                ))}
              </tr>
            ))}

          {!loading &&
            !error &&
            rows?.map((row) => (
              <tr
                key={row[keyField]}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={onRowClick ? 'is-clickable' : undefined}
              >
                {columns.map((col) => (
                  <td key={col.key} className={col.align === 'right' ? 'num-col' : undefined}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>

      {error && (
        <EmptyState icon={AlertCircle} title="Couldn't load this data" description={error} tone="error" />
      )}

      {showEmpty && (
        <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} action={emptyAction} />
      )}
    </div>
  );
}
