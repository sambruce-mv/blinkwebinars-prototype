'use client';

import * as React from 'react';
import { cn } from '../lib/utils';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  render?: (item: T) => React.ReactNode;
}

export interface RowAction<T> {
  label: string;
  onClick: (item: T) => void;
  variant?: 'default' | 'destructive';
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  className?: string;
  onRowClick?: (item: T) => void;
  rowActions?: RowAction<T>[];
}

function MoreVerticalIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" width="16" height="16" aria-hidden="true" strokeWidth={1.5}>
      <path
        d="M12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM12 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM12 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  className,
  onRowClick,
  rowActions,
}: DataTableProps<T>) {
  const [openIndex, setOpenIndex] = React.useState<number | null>(null);
  const [dropdownPos, setDropdownPos] = React.useState<{ top: number; right: number } | null>(null);

  React.useEffect(() => {
    if (openIndex === null) return;
    function handleOutside(e: MouseEvent) {
      if (!(e.target as Element).closest('[data-dt-action]')) setOpenIndex(null);
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [openIndex]);

  function handleActionClick(e: React.MouseEvent<HTMLButtonElement>, index: number) {
    e.stopPropagation();
    if (openIndex === index) { setOpenIndex(null); return; }
    const rect = e.currentTarget.getBoundingClientRect();
    setDropdownPos({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
    setOpenIndex(index);
  }

  return (
    <>
      <div className={cn('rounded-md bg-card-base overflow-hidden', className)}>
        <table className="w-full caption-bottom text-body-sm">
          <thead className="border-b">
            <tr>
              {columns.map((col) => (
                <th key={col.key} className="h-12 px-4 text-left align-middle text-title-8 text-content-tertiary">
                  {col.header}
                </th>
              ))}
              {rowActions && <th className="h-12 w-12 px-4" />}
            </tr>
          </thead>
          <tbody>
            {data.map((item, i) => (
              <tr
                key={i}
                className={cn(
                  'border-b transition-colors hover:bg-alpha-faint',
                  (onRowClick || rowActions) && 'cursor-pointer',
                )}
                onClick={() => onRowClick?.(item)}
              >
                {columns.map((col) => (
                  <td key={col.key} className="p-4 align-middle">
                    {col.render ? col.render(item) : String(item[col.key] ?? '')}
                  </td>
                ))}
                {rowActions && (
                  <td className="p-4 align-middle w-12">
                    <button
                      data-dt-action
                      onClick={(e) => handleActionClick(e, i)}
                      className="inline-flex items-center justify-center rounded-full h-8 w-8 text-content-tertiary hover:bg-alpha-faint hover:text-content-primary transition-colors focus:outline-none"
                      aria-label="Row actions"
                    >
                      <MoreVerticalIcon />
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {data.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length + (rowActions ? 1 : 0)}
                  className="h-24 text-center text-content-tertiary"
                >
                  No results.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {openIndex !== null && dropdownPos && rowActions && (
        <div
          data-dt-action
          style={{ position: 'fixed', top: dropdownPos.top, right: dropdownPos.right }}
          className="z-50 min-w-36 rounded-md border border-stroke-light bg-card-base py-1 shadow-md"
        >
          {rowActions.map((action) => (
            <button
              key={action.label}
              onClick={(e) => {
                e.stopPropagation();
                action.onClick(data[openIndex]);
                setOpenIndex(null);
              }}
              className={cn(
                'flex w-full items-center px-4 py-2 text-title-8 transition-colors hover:bg-alpha-faint',
                action.variant === 'destructive' ? 'text-destructive' : 'text-content-primary',
              )}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export { DataTable };
