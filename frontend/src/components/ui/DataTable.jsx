import { Fragment } from 'react';

export default function DataTable({
  columns = [],
  rows = [],
  rowKey = (row) => row.id,
  renderMobileCard,
  renderExpandedRow,
  isRowExpanded,
}) {
  return (
    <>
      <div className="hidden overflow-x-auto rounded-[10px] border border-border bg-surface shadow-sm md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-2/60 text-xs font-semibold uppercase tracking-wider text-muted">
              {columns.map((col, colIdx) => (
                <th
                  key={col.key}
                  className={`px-4 py-3 ${
                    colIdx === 0 ? 'sticky left-0 z-10 bg-surface' : ''
                  } ${col.align === 'right' ? 'text-right' : ''} ${
                    col.headerClassName || ''
                  }`.trim()}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row, idx) => {
              const key = rowKey(row, idx);
              const expanded = isRowExpanded ? isRowExpanded(row) : false;
              return (
                <Fragment key={key}>
                  {expanded && renderExpandedRow ? (
                    <tr>
                      <td colSpan={columns.length} className="bg-surface-2/35 p-4">
                        {renderExpandedRow(row)}
                      </td>
                    </tr>
                  ) : (
                    <tr className="theme-transition hover:bg-surface-2/40">
                      {columns.map((col, colIdx) => (
                        <td
                          key={col.key}
                          className={`px-4 py-3 ${
                            colIdx === 0 ? 'sticky left-0 z-10 bg-surface' : ''
                          } ${col.align === 'right' ? 'text-right' : ''} ${
                            col.numeric ? 'tabular-nums' : ''
                          } ${col.cellClassName || ''}`.trim()}
                        >
                          {col.render ? col.render(row) : row[col.key]}
                        </td>
                      ))}
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {renderMobileCard && (
        <div className="space-y-3 md:hidden">
          {rows.map((row, idx) => {
            const key = rowKey(row, idx);
            const expanded = isRowExpanded ? isRowExpanded(row) : false;
            return (
              <div key={key}>
                {expanded && renderExpandedRow ? renderExpandedRow(row) : renderMobileCard(row)}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
