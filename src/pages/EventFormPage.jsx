import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../lib/api'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Textarea from '../components/ui/Textarea'
import Button from '../components/ui/Button'
import LoadingSpinner from '../components/ui/LoadingSpinner'

export default function EventFormPage() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    event_date: '',
    location: '',
  })
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isEdit) {
      api.get(`/admin/events/${id}`).then((res) => {
        const item = res.data.data || res.data
        setFormData({
          title: item.title || '',
          description: item.description || '',
          event_date: item.event_date?.split('T')[0] || '',
          location: item.location || '',
        })
        setLoading(false)
      }).catch(() => navigate('/events'))
    }
  }, [id, isEdit, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (isEdit) {
        await api.put(`/admin/events/${id}`, formData)
      } else {
        await api.post('/admin/events', formData)
      }
      navigate('/events')
    } catch (err) {
      console.error('Failed to save event:', err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner className="mt-20" />

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Edit Event' : 'Create Event'}
        description={isEdit ? 'Update event details' : 'Add a new event'}
      />

      <Card className="max-w-2xl">
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Title"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />

          <Input
            label="Event Date"
            type="date"
            value={formData.event_date}
            onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
          />

          <Input
            label="Location"
            value={formData.location}
            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
          />

          <Textarea
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="flex items-center gap-3 pt-4">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Update' : 'Create'}
            </Button>
            <Button type="button" variant="ghost" onClick={() => navigate('/events')}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
