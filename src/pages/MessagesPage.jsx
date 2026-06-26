import { useEffect, useState } from 'react'
import api from '../lib/api'
import PageHeader from '../components/ui/PageHeader'
import DataTable from '../components/ui/DataTable'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'
import Badge from '../components/ui/Badge'
import Modal from '../components/ui/Modal'
import Button from '../components/ui/Button'
import { Trash2, Eye } from 'lucide-react'
import { createColumnHelper } from '@tanstack/react-table'

const columnHelper = createColumnHelper()

export default function MessagesPage() {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [viewMessage, setViewMessage] = useState(null)

  const fetchMessages = async () => {
    try {
      const response = await api.get('/admin/messages')
      setMessages(response.data.data || response.data)
    } catch (err) {
      console.error('Failed to fetch messages:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMessages()
  }, [])

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      await api.delete(`/admin/messages/${deleteId}`)
      setMessages((prev) => prev.filter((m) => m.id !== deleteId))
      setDeleteId(null)
    } catch (err) {
      console.error('Failed to delete message:', err)
    } finally {
      setDeleting(false)
    }
  }

  const columns = [
    columnHelper.accessor('name', { header: 'Name' }),
    columnHelper.accessor('email', { header: 'Email' }),
    columnHelper.accessor('subject', { header: 'Subject' }),
    columnHelper.accessor('created_at', {
      header: 'Date',
      cell: (info) => new Date(info.getValue()).toLocaleDateString(),
    }),
    columnHelper.accessor('is_read', {
      header: 'Status',
      cell: (info) => (
        <Badge color={info.getValue() ? 'gray' : 'blue'}>
          {info.getValue() ? 'Read' : 'Unread'}
        </Badge>
      ),
    }),
    columnHelper.display({
      id: 'actions',
      header: 'Actions',
      cell: (info) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMessage(info.row.original)}
            className="p-1.5 text-gray-500 hover:text-primary hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Eye size={16} />
          </button>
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
      <PageHeader title="Messages" description="View contact form messages" />

      {messages.length === 0 ? (
        <EmptyState title="No messages" description="No messages received yet." />
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <DataTable columns={columns} data={messages} searchPlaceholder="Search messages..." />
        </div>
      )}

      <Modal
        isOpen={!!viewMessage}
        onClose={() => setViewMessage(null)}
        title={viewMessage?.subject || 'Message'}
      >
        {viewMessage && (
          <div className="space-y-3">
            <p className="text-sm"><span className="font-medium">From:</span> {viewMessage.name} ({viewMessage.email})</p>
            <p className="text-sm"><span className="font-medium">Date:</span> {new Date(viewMessage.created_at).toLocaleString()}</p>
            <div className="border-t pt-3">
              <p className="text-sm text-gray-700 whitespace-pre-wrap">{viewMessage.message}</p>
            </div>
            <div className="flex justify-end pt-2">
              <Button variant="ghost" onClick={() => setViewMessage(null)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Message"
        message="Are you sure you want to delete this message?"
        loading={deleting}
      />
    </div>
  )
}
