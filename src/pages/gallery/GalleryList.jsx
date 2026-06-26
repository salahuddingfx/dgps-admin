import { useEffect, useState, useRef } from 'react';
import { Plus, Trash2, Loader2, Upload, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import api from '../../lib/api';

export default function GalleryList() {
  const [albums, setAlbums] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [photosLoading, setPhotosLoading] = useState(false);
  const [albumTitle, setAlbumTitle] = useState('');
  const [showAddAlbum, setShowAddAlbum] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const fetchAlbums = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/gallery');
      setAlbums(res.data.data || res.data);
    } catch {
      toast.error('Failed to load albums');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAlbums(); }, []);

  const fetchPhotos = async (albumId) => {
    setPhotosLoading(true);
    try {
      const res = await api.get(`/admin/gallery/${albumId}`);
      setSelectedAlbum(res.data.data || res.data);
      setPhotos(res.data.data?.photos || res.data.photos || []);
    } catch {
      toast.error('Failed to load photos');
    } finally {
      setPhotosLoading(false);
    }
  };

  const handleAddAlbum = async () => {
    if (!albumTitle.trim()) return;
    try {
      const res = await api.post('/admin/gallery', { title: albumTitle });
      toast.success('Album created');
      setAlbums([res.data.data || res.data, ...albums]);
      setAlbumTitle('');
      setShowAddAlbum(false);
    } catch {
      toast.error('Failed to create album');
    }
  };

  const handleDeleteAlbum = async (id) => {
    if (!confirm('Delete this album and all its photos?')) return;
    try {
      await api.delete(`/admin/gallery/${id}`);
      toast.success('Album deleted');
      setAlbums(albums.filter((a) => a.id !== id));
      if (selectedAlbum?.id === id) {
        setSelectedAlbum(null);
        setPhotos([]);
      }
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleUploadPhotos = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length || !selectedAlbum) return;
    setUploading(true);
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append('photos[]', f));
      await api.post(`/admin/gallery/${selectedAlbum.id}/photos`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Photos uploaded');
      fetchPhotos(selectedAlbum.id);
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleDeletePhoto = async (photoId) => {
    if (!confirm('Delete this photo?')) return;
    try {
      await api.delete(`/admin/gallery/photos/${photoId}`);
      toast.success('Photo deleted');
      setPhotos(photos.filter((p) => p.id !== photoId));
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold">Gallery</h1>
        <button onClick={() => setShowAddAlbum(!showAddAlbum)} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
          <Plus className="h-4 w-4" /> Add Album
        </button>
      </div>
      {showAddAlbum && (
        <div className="bg-white rounded-lg shadow p-4 mb-4 flex gap-2">
          <input
            value={albumTitle}
            onChange={(e) => setAlbumTitle(e.target.value)}
            placeholder="Album title"
            className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button onClick={handleAddAlbum} className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">Create</button>
        </div>
      )}
      {selectedAlbum ? (
        <div>
          <button onClick={() => { setSelectedAlbum(null); setPhotos([]); }} className="text-blue-600 hover:underline mb-4">&larr; Back to Albums</button>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold">{selectedAlbum.title}</h2>
            <div className="flex gap-2">
              <input ref={fileRef} type="file" multiple accept="image/*" onChange={handleUploadPhotos} className="hidden" />
              <button onClick={() => fileRef.current?.click()} disabled={uploading} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 disabled:opacity-50">
                {uploading ? <Loader2 className="animate-spin h-4 w-4" /> : <Upload className="h-4 w-4" />}
                Upload Photos
              </button>
            </div>
          </div>
          {photosLoading ? (
            <div className="flex items-center justify-center h-32"><Loader2 className="animate-spin h-6 w-6 text-blue-500" /></div>
          ) : photos.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No photos in this album</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {photos.map((photo) => (
                <div key={photo.id} className="relative group">
                  <img src={photo.url || photo.path} alt="" className="w-full h-40 object-cover rounded-lg" />
                  <button
                    onClick={() => handleDeletePhoto(photo.id)}
                    className="absolute top-2 right-2 bg-red-600 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">ID</th>
                <th className="px-4 py-3 text-left">Album</th>
                <th className="px-4 py-3 text-left">Photos</th>
                <th className="px-4 py-3 text-left">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan="4" className="text-center py-8"><Loader2 className="animate-spin h-6 w-6 mx-auto text-blue-500" /></td></tr>
              ) : albums.length === 0 ? (
                <tr><td colSpan="4" className="text-center py-8 text-gray-500">No albums</td></tr>
              ) : albums.map((album) => (
                <tr key={album.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => fetchPhotos(album.id)}>
                  <td className="px-4 py-3">{album.id}</td>
                  <td className="px-4 py-3 font-medium">{album.title}</td>
                  <td className="px-4 py-3">{album.photos_count ?? album.photos?.length ?? 0}</td>
                  <td className="px-4 py-3">
                    <button onClick={(e) => { e.stopPropagation(); handleDeleteAlbum(album.id); }} className="text-red-600 hover:text-red-800">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
