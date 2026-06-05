'use client';

import { DataTable, type DataTableColumn, Badge } from '@mindvalley-ai-advanced/ui';
import type { User } from '@mindvalley-ai-advanced/shared';

const columns: DataTableColumn<User & Record<string, unknown>>[] = [
  { key: 'email', header: 'Email' },
  { key: 'displayName', header: 'Name', render: (u) => u.displayName || '--' },
  {
    key: 'role',
    header: 'Role',
    render: (u) => (
      <Badge variant={u.role === 'ADMIN' ? 'default' : 'secondary'}>{u.role}</Badge>
    ),
  },
  { key: 'authProvider', header: 'Provider' },
  {
    key: 'createdAt',
    header: 'Joined',
    render: (u) => new Date(u.createdAt).toLocaleDateString(),
  },
];

export default function UsersPage() {
  // TODO: Fetch users from API
  const users: (User & Record<string, unknown>)[] = [];

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Users</h1>
      <DataTable columns={columns} data={users} />
    </div>
  );
}
