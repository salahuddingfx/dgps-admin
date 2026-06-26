import { useEffect, useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../lib/api';

export default function SettingsPage() {
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/admin/settings')
      .then((res) => {
        const data = res.data.data || res.data;
        if (Array.isArray(data)) {
          const grouped = {};
          data.forEach((s) => {
            const group = s.group || 'general';
            if (!grouped[group]) grouped[group] = [];
            grouped[group].push(s);
          });
          setSettings(grouped);
        } else {
          setSettings(data);
        }
      })
      .catch(() => toast.error('Failed to load settings'))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (group, key, value) => {
    setSettings((prev) => ({
      ...prev,
      [group]: prev[group].map((s) =>
        s.key === key ? { ...s, value } : s
      ),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const allSettings = {};
      Object.values(settings).flat().forEach((s) => {
        allSettings[s.key] = s.value;
      });
      await api.put('/admin/settings', { settings: allSettings });
      toast.success('Settings saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save');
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
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? <Loader2 className="animate-spin h-4 w-4" /> : <Save className="h-4 w-4" />}
          Save All
        </button>
      </div>
      {Object.entries(settings).map(([group, items]) => (
        <div key={group} className="bg-white rounded-lg shadow mb-6">
          <div className="px-6 py-4 border-b">
            <h2 className="text-lg font-semibold capitalize">{group.replace(/_/g, ' ')}</h2>
          </div>
          <div className="p-6 space-y-4">
            {items.map((item) => (
              <div key={item.key} className="grid grid-cols-3 gap-4 items-center">
                <label className="text-sm font-medium text-gray-700 capitalize">
                  {item.key.replace(/_/g, ' ')}
                </label>
                <div className="col-span-2">
                  {item.type === 'boolean' ? (
                    <select
                      value={item.value ? '1' : '0'}
                      onChange={(e) => handleChange(group, item.key, e.target.value === '1')}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="1">Yes</option>
                      <option value="0">No</option>
                    </select>
                  ) : item.type === 'textarea' ? (
                    <textarea
                      value={item.value || ''}
                      onChange={(e) => handleChange(group, item.key, e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <input
                      type={item.type || 'text'}
                      value={item.value || ''}
                      onChange={(e) => handleChange(group, item.key, e.target.value)}
                      className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
      {Object.keys(settings).length === 0 && (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          No settings found
        </div>
      )}
    </div>
  );
}
