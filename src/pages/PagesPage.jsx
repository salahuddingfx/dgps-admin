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

export default function PagesPage() {
  const [pages, setPages] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchPages = async () => {
    try {
      const response = await api.get('/admin/pages')
      setPages(response.data.data || response.data)
    } catch (err) {
      console.error('Failed to fetch pages:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPages()
  }, [])

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      await api.delete(`/admin/pages/${deleteId}`)
      setPages((prev) => prev.filter((p) => p.id !== deleteId))
      setDeleteId(null)
    } catch (err) {
      console.error('Failed to delete page:', err)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    columnHelper.accessor('title', { header: 'Title' }),
    columnHelper.accessor('slug', { header: 'Slug' }),
    columnHelper.accessor('is_published', {
      header: 'Status',
      cell: (info) => (
        <Badge color={info.getValue() ? 'green' : 'gray'}>
          {info.getValue() ? 'Published' : 'Draft'}
        </Badge>
      ),
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: (info) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/pages/${info.row.original.id}/edit`}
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
        title="Pages"
        description="Manage website pages"
        actions={
          <Link to="/pages/create">
            <Button>
              <Plus size={16} /> Add Page
            </Button>
          </Link>
        }
      />

      {pages.length === 0 ? (
        <EmptyState title="No pages" description="No pages have been created yet." />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <DataTable columns={columns} data={pages} searchPlaceholder="Search pages..." />
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Page"
        message="Are you sure you want to delete this page?"
        loading={deleting}
      />
    </div>
  )
}
