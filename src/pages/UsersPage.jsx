import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../lib/api'
import PageHeader from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'
import Button from '../components/ui/Button'
import Badge from '../components/ui/Badge'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { createColumnHelper } from '@tanstack/react-table'

const columnHelper = createColumnHelper()

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchUsers = async () => {
    try {
      const response = await api.get('/admin/users')
      setUsers(response.data.data || response.data)
    } catch (err) {
      console.error('Failed to fetch users:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      await api.delete(`/admin/users/${deleteId}`)
      setUsers((prev) => prev.filter((u) => u.id !== deleteId))
      setDeleteId(null)
    } catch (err) {
      console.error('Failed to delete user:', err)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    columnHelper.accessor('name', { header: 'Name' }),
    columnHelper.accessor('email', { header: 'Email' }),
    columnHelper.accessor('role', {
      header: 'Role',
      cell: (info) => (
        <Badge color={info.getValue() === 'admin' ? 'purple' : 'blue'}>
          {info.getValue() || 'User'}
        </Badge>
      ),
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: (info) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/users/${info.row.original.id}/edit`}
            className="p-1.5 text-gray-500 hover:text-primary hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Pencil size={16} />
          </Link>
          <button
            onClick={() => setDeleteId(info.row.original.id)}
            className="p-1.5 text-gray-500 hover:text-danger hover:bg-red-50 rounded-lg transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    }),
  ]

  if (loading) return <LoadingSpinner className="mt-20" />

  return (
    <div>
      <PageHeader
        title="Users"
        description="Manage admin users"
        actions={
          <Link to="/users/create">
            <Button>
              <Plus size={16} /> Add User
            </Button>
          </Link>
        }
      />

      {users.length === 0 ? (
        <EmptyState title="No users" description="No users have been created yet." />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <DataTable columns={columns} data={users} searchPlaceholder="Search users..." />
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete User"
        message="Are you sure you want to delete this user?"
        loading={deleting}
      />
    </div>
  )
}
