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

export default function StudentsPage() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const fetchStudents = async () => {
    try {
      const response = await api.get('/admin/students')
      setStudents(response.data.data || response.data)
    } catch (err) {
      console.error('Failed to fetch students:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStudents()
  }, [])

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      await api.delete(`/admin/students/${deleteId}`)
      setStudents((prev) => prev.filter((s) => s.id !== deleteId))
      setDeleteId(null)
    } catch (err) {
      console.error('Failed to delete student:', err)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    columnHelper.accessor('name', { header: 'Name' }),
    columnHelper.accessor('roll_number', { header: 'Roll No.' }),
    columnHelper.accessor('class_name', { header: 'Class' }),
    columnHelper.accessor('guardian_name', { header: 'Guardian' }),
    columnHelper.accessor('is_active', {
      header: 'Status',
      cell: (info) => (
        <Badge color={info.getValue() ? 'green' : 'gray'}>
          {info.getValue() ? 'Active' : 'Inactive'}
        </Badge>
      ),
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: (info) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/students/${info.row.original.id}/edit`}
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
        title="Students"
        description="Manage school students"
        actions={
          <Link to="/students/create">
            <Button>
              <Plus size={16} /> Add Student
            </Button>
          </Link>
        }
      />

      {students.length === 0 ? (
        <EmptyState title="No students" description="No students have been added yet." />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <DataTable columns={columns} data={students} searchPlaceholder="Search students..." />
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Student"
        message="Are you sure you want to delete this student?"
        loading={deleting}
      />
    </div>
  )
}
