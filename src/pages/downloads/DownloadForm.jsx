import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader2, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../lib/api';

const fileTypes = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'zip', 'rar', 'image', 'video', 'other'];
const categories = ['forms', 'syllabus', 'result', 'notice', 'circular', 'report', 'other'];

export default function DownloadForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    file: null,
    file_type: 'pdf',
    category: 'forms',
  });

  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      api.get(`/admin/downloads/${id}`)
        .then((res) => {
          const d = res.data.data || res.data;
          setForm({ ...d, file: null });
        })
        .catch(() => { toast.error('Failed to load download'); navigate('/downloads'); })
        .finally(() => setLoading(false));
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('description', form.description || '');
      formData.append('file_type', form.file_type);
      formData.append('category', form.category);
      if (form.file) formData.append('file', form.file);
      if (isEdit) {
        formData.append('_method', 'PUT');
        await api.post(`/admin/downloads/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Download updated');
      } else {
        await api.post('/admin/downloads', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Download created');
      }
      navigate('/downloads');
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
      <button onClick={() => navigate('/downloads')} className="flex items-center gap-1 text-gray-600 hover:text-gray-800 mb-4">
        <ArrowLeft className="h-4 w-4" /> Back to Downloads
      </button>
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold mb-6">{isEdit ? 'Edit Download' : 'Create Download'}</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
            <input name="title" value={form.title} onChange={handleChange} required className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={3} className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">File Type</label>
              <select name="file_type" value={form.file_type} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg">
                {fileTypes.map((t) => <option key={t} value={t}>{t.toUpperCase()}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select name="category" value={form.category} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg">
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">File {isEdit ? '(leave empty to keep current)' : ''}</label>
            <input type="file" onChange={(e) => setForm((prev) => ({ ...prev, file: e.target.files[0] }))} className="w-full px-3 py-2 border rounded-lg" />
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
