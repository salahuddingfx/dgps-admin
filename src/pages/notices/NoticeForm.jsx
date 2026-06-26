import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../lib/api';

const categories = ['general', 'academic', 'exam', 'event', 'holiday', 'urgent'];

export default function NoticeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'general',
    date: '',
    description: '',
    has_pdf: false,
    is_important: false,
  });

  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      api.get(`/admin/notices/${id}`)
        .then((res) => setForm(res.data.data || res.data))
        .catch(() => { toast.error('Failed to load notice'); navigate('/notices'); })
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/admin/notices/${id}`, form);
        toast.success('Notice updated');
      } else {
        await api.post('/admin/notices', form);
        toast.success('Notice created');
      }
      navigate('/notices');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin h-8 w-8 text-blue-500" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <button onClick={() => navigate('/notices')} className="flex items-center gap-1 text-gray-600 hover:text-gray-800 mb-4">
        <ArrowLeft className="h-4 w-4" /> Back to Notices
      </button>
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold mb-6">{isEdit ? 'Edit Notice' : 'Create Notice'}</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input name="title" value={form.title} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input name="date" type="date" value={form.date?.slice(0, 10) || ''} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={5} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2">
              <input name="has_pdf" type="checkbox" checked={form.has_pdf} onChange={handleChange} className="h-4 w-4" />
              <span className="text-sm font-medium text-gray-700">Has PDF</span>
            </label>
            <label className="flex items-center gap-2">
              <input name="is_important" type="checkbox" checked={form.is_important} onChange={handleChange} className="h-4 w-4" />
              <span className="text-sm font-medium text-gray-700">Important</span>
            </label>
          </div>
          <button type="submit" disabled={saving} className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2">
            {saving && <Loader2 className="animate-spin h-4 w-4" />}
            {isEdit ? 'Update' : 'Create'}
          </button>
        </form>
      </div>
    </div>
  );
}
