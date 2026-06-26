import { useEffect, useState } from 'react';
import { Trash2, Loader2, Search, Mail, MailOpen } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../lib/api';

export default function MessagesList() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/messages', { params: search ? { search } : {} });
      setMessages(res.data.data || res.data);
    } catch {
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMessages(); }, [search]);

  const handleView = async (msg) => {
    setSelectedMessage(msg);
    setModalOpen(true);
    if (!msg.is_read) {
      try {
        await api.put(`/admin/messages/${msg.id}/read`);
        setMessages(messages.map((m) => m.id === msg.id ? { ...m, is_read: true } : m));
      } catch {
        // silent
      }
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this message?')) return;
    try {
      await api.delete(`/admin/messages/${id}`);
      toast.success('Message deleted');
      setMessages(messages.filter((m) => m.id !== id));
      if (selectedMessage?.id === id) {
        setModalOpen(false);
        setSelectedMessage(null);
      }
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Messages</h1>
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
              <th className="px-4 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-left">Subject</th>
              <th className="px-4 py-3 text-left">Read</th>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="7" className="text-center py-8"><Loader2 className="animate-spin h-6 w-6 mx-auto text-blue-500" /></td></tr>
            ) : messages.length === 0 ? (
              <tr><td colSpan="7" className="text-center py-8 text-gray-500">No messages</td></tr>
            ) : messages.map((m) => (
              <tr key={m.id} className={`hover:bg-gray-50 cursor-pointer ${!m.is_read ? 'bg-blue-50' : ''}`} onClick={() => handleView(m)}>
                <td className="px-4 py-3">{m.id}</td>
                <td className="px-4 py-3 font-medium">{m.name}</td>
                <td className="px-4 py-3">{m.email}</td>
                <td className="px-4 py-3">{m.subject}</td>
                <td className="px-4 py-3">
                  {m.is_read ? <MailOpen className="h-4 w-4 text-gray-400" /> : <Mail className="h-4 w-4 text-blue-600" />}
                </td>
                <td className="px-4 py-3">{m.created_at?.slice(0, 10)}</td>
                <td className="px-4 py-3">
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(m.id); }} className="text-red-600 hover:text-red-800">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modalOpen && selectedMessage && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">{selectedMessage.subject}</h2>
                <button onClick={() => { setModalOpen(false); setSelectedMessage(null); }} className="text-gray-500 hover:text-gray-700 text-xl">&times;</button>
              </div>
              <div className="text-sm text-gray-500 mb-4">
                <p>From: <span className="font-medium text-gray-700">{selectedMessage.name}</span> ({selectedMessage.email})</p>
                <p>Date: {selectedMessage.created_at}</p>
              </div>
              <div className="border-t pt-4 text-gray-700 whitespace-pre-wrap">{selectedMessage.message || selectedMessage.body}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
