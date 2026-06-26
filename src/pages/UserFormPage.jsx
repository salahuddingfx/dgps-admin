import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../lib/api'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Select from '../components/ui/Select'
import Button from '../components/ui/Button'
import LoadingSpinner from '../components/ui/LoadingSpinner'

export default function UserFormPage() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user',
  })
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (isEdit) {
      api.get(`/admin/users/${id}`).then((res) => {
        const item = res.data.data || res.data
        setFormData({
          name: item.name || '',
          email: item.email || '',
          password: '',
          role: item.role || 'user',
        })
        setLoading(false)
      }).catch(() => navigate('/users'))
    }
  }, [id, isEdit, navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = { ...formData }
      if (!payload.password && isEdit) {
        delete payload.password
      }
      if (isEdit) {
        await api.put(`/admin/users/${id}`, payload)
      } else {
        await api.post('/admin/users', payload)
      }
      navigate('/users')
    } catch (err) {
      console.error('Failed to save user:', err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner className="mt-20" />

  return (
    <div>
      <PageHeader
        title={isEdit ? 'Edit User' : 'Create User'}
        description={isEdit ? 'Update user details' : 'Add a new admin user'}
      />

      <Card className="max-w-lg">
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
          />

          <Input
            label="Email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />

          <Input
            label={isEdit ? 'Password (leave blank to keep current)' : 'Password'}
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required={!isEdit}
          />

          <Select
            label="Role"
            value={formData.role}
            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
          >
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </Select>

          <div className="flex items-center gap-3 pt-4">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Update' : 'Create'}
            </Button>
            <Button type="button" variant="ghost" onClick={() => navigate('/users')}>
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
