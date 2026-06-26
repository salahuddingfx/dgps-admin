import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Loader2, Search } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../lib/api';

const categories = ['general', 'academic', 'exam', 'event', 'holiday', 'urgent'];

export default function NoticesList() {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [selected, setSelected] = useState([]);

  const fetchNotices = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (categoryFilter) params.category = categoryFilter;
      const res = await api.get('/admin/notices', { params });
      setNotices(res.data.data || res.data);
    } catch {
      toast.error('Failed to load notices');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotices(); }, [search, categoryFilter]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this notice?')) return;
    try {
      await api.delete(`/admin/notices/${id}`);
      toast.success('Notice deleted');
      setNotices(notices.filter((n) => n.id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleBulkDelete = async () => {
    if (!selected.length) return;
    if (!confirm(`Delete ${selected.length} notices?`)) return;
    try {
      await api.post('/admin/notices/bulk-delete', { ids: selected });
      toast.success('Notices deleted');
      setNotices(notices.filter((n) => !selected.includes(n.id)));
      setSelected([]);
    } catch {
      toast.error('Bulk delete failed');
    }
  };

  const toggleSelect = (id) => {
    setSelected((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selected.length === notices.length) {
      setSelected([]);
    } else {
      setSelected(notices.map((n) => n.id));
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Notices</h1>
        <Link to="/notices/create" className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
          <Plus className="h-4 w-4" /> Add Notice
        </Link>
      </div>
      <div className="flex gap-4 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="border rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        {selected.length > 0 && (
          <button onClick={handleBulkDelete} className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700">
            Delete ({selected.length})
          </button>
        )}
      </div>
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">
                <input type="checkbox" checked={selected.length === notices.length && notices.length > 0} onChange={toggleSelectAll} />
              </th>
              <th className="px-4 py-3 text-left">ID</th>
              <th className="px-4 py-3 text-left">Title</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Important</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="7" className="text-center py-8"><Loader2 className="animate-spin h-6 w-6 mx-auto text-blue-500" /></td></tr>
            ) : notices.length === 0 ? (
              <tr><td colSpan="7" className="text-center py-8 text-gray-500">No notices found</td></tr>
            ) : notices.map((n) => (
              <tr key={n.id} className="hover:bg-gray-50">
                <td className="px-4 py-3"><input type="checkbox" checked={selected.includes(n.id)} onChange={() => toggleSelect(n.id)} /></td>
                <td className="px-4 py-3">{n.id}</td>
                <td className="px-4 py-3 font-medium">{n.title}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-700">{n.category}</span>
                </td>
                <td className="px-4 py-3">{n.date}</td>
                <td className="px-4 py-3">{n.is_important ? 'Yes' : 'No'}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Link to={`/notices/${n.id}/edit`} className="text-blue-600 hover:text-blue-800">
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button onClick={() => handleDelete(n.id)} className="text-red-600 hover:text-red-800">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
