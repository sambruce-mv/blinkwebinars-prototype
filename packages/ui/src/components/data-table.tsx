'use client';

import * as React from 'react';
import { cn } from '../lib/utils';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  render?: (item: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  className?: string;
  onRowClick?: (item: T) => void;
  onRowAction?: (item: T) => void;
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
  onRowAction,
}: DataTableProps<T>) {
  return (
    <div className={cn('rounded-md bg-card-base overflow-hidden', className)}>
      <table className="w-full caption-bottom text-body-sm">
        <thead className="border-b">
          <tr>
            {columns.map((col) => (
              <th key={col.key} className="h-12 px-4 text-left align-middle text-title-8 text-content-tertiary">
                {col.header}
              </th>
            ))}
            {onRowAction && <th className="h-12 w-12 px-4" />}
          </tr>
        </thead>
        <tbody>
          {data.map((item, i) => (
            <tr
              key={i}
              className={cn(
                'border-b transition-colors hover:bg-alpha-faint',
                (onRowClick || onRowAction) && 'cursor-pointer',
              )}
              onClick={() => onRowClick?.(item)}
            >
              {columns.map((col) => (
                <td key={col.key} className="p-4 align-middle">
                  {col.render ? col.render(item) : String(item[col.key] ?? '')}
                </td>
              ))}
              {onRowAction && (
                <td className="p-4 align-middle w-12">
                  <button
                    onClick={(e) => { e.stopPropagation(); onRowAction(item); }}
                    className="inline-flex items-center justify-center rounded-full h-8 w-8 bg-transparent border border-transparent text-content-tertiary hover:bg-alpha-faint hover:text-content-primary transition-colors focus:outline-none"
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
                colSpan={columns.length + (onRowAction ? 1 : 0)}
                className="h-24 text-center text-content-tertiary"
              >
                No results.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export { DataTable };
