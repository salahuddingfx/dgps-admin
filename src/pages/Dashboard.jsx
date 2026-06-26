import { useEffect, useState } from 'react'
import api from '../lib/api'
import Card from '../components/ui/Card'
import PageHeader from '../components/ui/PageHeader'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { Users, Bell, Newspaper, Calendar } from 'lucide-react'

const statCards = [
  { title: 'Students', key: 'students', icon: Users, color: 'bg-blue-100 text-blue-600' },
  { title: 'Notices', key: 'notices', icon: Bell, color: 'bg-green-100 text-green-600' },
  { title: 'News', key: 'news', icon: Newspaper, color: 'bg-purple-100 text-purple-600' },
  { title: 'Events', key: 'events', icon: Calendar, color: 'bg-orange-100 text-orange-600' },
]

export default function Dashboard() {
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/admin/dashboard')
        setStats(response.data)
      } catch (err) {
        console.error('Failed to fetch dashboard stats:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  if (loading) return <LoadingSpinner className="mt-20" />

  return (
    <div>
      <PageHeader title="Dashboard" description="Welcome to DGPS Admin Panel" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card) => (
          <Card key={card.key} className="p-6">
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-lg ${card.color}`}>
                <card.icon size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-500">{card.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stats[card.key] ?? 0}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
