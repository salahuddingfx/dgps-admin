import { Inbox } from 'lucide-react'

export default function EmptyState({ title = 'No data', description = 'No items found.', action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <Inbox size={48} className="text-gray-300 mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 mb-4">{description}</p>
      {action}
    </div>
  )
}
