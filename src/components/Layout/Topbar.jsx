import { useDispatch, useSelector } from 'react-redux'
import { toggleSidebar } from '../../store/uiSlice'
import { Menu, ChevronRight } from 'lucide-react'

export default function Topbar() {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)

  return (
    <header className="sticky top-0 z-30 flex items-center h-16 px-4 bg-white border-b border-gray-200 lg:px-6">
      <button
        onClick={() => dispatch(toggleSidebar())}
        className="p-2 -ml-2 text-gray-500 hover:text-gray-700 lg:hidden"
      >
        <Menu size={20} />
      </button>

      <div className="hidden lg:flex items-center gap-1 text-sm text-gray-500">
        <span>Admin</span>
        <ChevronRight size={14} />
      </div>

      <div className="ml-auto flex items-center gap-4">
        <span className="text-sm text-gray-700 hidden sm:block">
          {user?.name || 'Admin'}
        </span>
      </div>
    </header>
  )
}
