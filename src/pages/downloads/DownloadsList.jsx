import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Loader2, Search, Download } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../lib/api';

export default function DownloadsList() {
  const [downloads, setDownloads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchDownloads = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/downloads', { params: search ? { search } : {} });
      setDownloads(res.data.data || res.data);
    } catch {
      toast.error('Failed to load downloads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDownloads(); }, [search]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this download?')) return;
    try {
      await api.delete(`/admin/downloads/${id}`);
      toast.success('Download deleted');
      setDownloads(downloads.filter((d) => d.id !== id));
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Downloads</h1>
        <Link to="/downloads/create" className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
          <Plus className="h-4 w-4" /> Add Download
        </Link>
      </div>
      <div className="mb-4 relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">ID</th>
              <th className="px-4 py-3 text-left">Title</th>
              <th className="px-4 py-3 text-left">Type</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Downloads</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="6" className="text-center py-8"><Loader2 className="animate-spin h-6 w-6 mx-auto text-blue-500" /></td></tr>
            ) : downloads.length === 0 ? (
              <tr><td colSpan="6" className="text-center py-8 text-gray-500">No downloads found</td></tr>
            ) : downloads.map((d) => (
              <tr key={d.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">{d.id}</td>
                <td className="px-4 py-3 font-medium">{d.title}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-1 text-xs rounded-full bg-orange-100 text-orange-700">{d.file_type}</span>
                </td>
                <td className="px-4 py-3">{d.category}</td>
                <td className="px-4 py-3 flex items-center gap-1">
                  <Download className="h-3 w-3" /> {d.download_count}
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <Link to={`/downloads/${d.id}/edit`} className="text-blue-600 hover:text-blue-800">
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <button onClick={() => handleDelete(d.id)} className="text-red-600 hover:text-red-800">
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
