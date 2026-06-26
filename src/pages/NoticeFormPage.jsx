import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../lib/api'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Textarea from '../components/ui/Textarea'
import Button from '../components/ui/Button'
import LoadingSpinner from '../components/ui/LoadingSpinner'

export default function NoticeFormPage() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    is_published: false,
  })
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isEdit) {
      api.get(`/admin/notices/${id}`).then((res) => {
        const notice = res.data.data || res.data
        setFormData({
          title: notice.title || '',
          content: notice.content || '',
          is_published: notice.is_published || false,
        })
        setLoading(false)
      }).catch(() => navigate('/notices'))
    }
  }, [id, isEdit, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (isEdit) {
        await api.put(`/admin/notices/${id}`, formData)
      } else {
        await api.post('/admin/notices', formData)
      }
      navigate('/notices')
    } catch (err) {
      console.error('Failed to save notice:', err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner className="mt-20" />

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Edit Notice' : 'Create Notice'}
        description={isEdit ? 'Update notice details' : 'Add a new notice'}
      />

      <Card className="max-w-2xl">
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <Textarea
            label="Content"
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            required
          />

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.is_published}
              onChange={(e) => setFormData({ ...formData, is_published: e.target.checked })}
              className="rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span className="text-sm text-gray-700">Published</span>
          </label>

          <div className="flex items-center gap-3 pt-4">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Update' : 'Create'}
            </Button>
            <Button type="button" variant="ghost" onClick={() => navigate('/notices')}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
