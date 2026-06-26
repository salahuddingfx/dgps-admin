import { useState, useEffect } from 'react'
import api from '../lib/api'
import PageHeader from '../components/ui/PageHeader'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Textarea from '../components/ui/Textarea'
import Button from '../components/ui/Button'
import LoadingSpinner from '../components/ui/LoadingSpinner'

export default function SettingsPage() {
  const [formData, setFormData] = useState({
    school_name: '',
    school_email: '',
    school_phone: '',
    school_address: '',
    school_about: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/admin/settings').then((res) => {
      const settings = res.data.data || res.data
      setFormData({
        school_name: settings.school_name || '',
        school_email: settings.school_email || '',
        school_phone: settings.school_phone || '',
        school_address: settings.school_address || '',
        school_about: settings.school_about || '',
      })
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.put('/admin/settings', formData)
    } catch (err) {
      console.error('Failed to save settings:', err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingSpinner className="mt-20" />

  return (
    <div>
      <PageHeader title="Settings" description="Manage school settings" />

      <Card className="max-w-2xl">
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="School Name"
            value={formData.school_name}
            onChange={(e) => setFormData({ ...formData, school_name: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Email"
              type="email"
              value={formData.school_email}
              onChange={(e) => setFormData({ ...formData, school_email: e.target.value })}
            />
            <Input
              label="Phone"
              value={formData.school_phone}
              onChange={(e) => setFormData({ ...formData, school_phone: e.target.value })}
            />
          </div>

          <Input
            label="Address"
            value={formData.school_address}
            onChange={(e) => setFormData({ ...formData, school_address: e.target.value })}
          />

          <Textarea
            label="About"
            value={formData.school_about}
            onChange={(e) => setFormData({ ...formData, school_about: e.target.value })}
            rows={5}
          />

          <div className="pt-4">
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
