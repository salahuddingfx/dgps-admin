import { useEffect, useState } from 'react'
import api from '../lib/api'
import PageHeader from '../components/ui/PageHeader'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'
import ConfirmDialog from '../components/ui/ConfirmDialog'
import Button from '../components/ui/Button'
import { Plus, Trash2, Image } from 'lucide-react'

export default function GalleryPage() {
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteId, setDeleteId] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [uploading, setUploading] = useState(false)

  const fetchImages = async () => {
    try {
      const response = await api.get('/admin/gallery')
      setImages(response.data.data || response.data)
    } catch (err) {
      console.error('Failed to fetch images:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchImages()
  }, [])

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setUploading(true)
    const formData = new FormData()
    formData.append('image', file)
    try {
      await api.post('/admin/gallery', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      fetchImages()
    } catch (err) {
      console.error('Failed to upload image:', err)
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteId) return
    setDeleting(true)
    try {
      await api.delete(`/admin/gallery/${deleteId}`)
      setImages((prev) => prev.filter((img) => img.id !== deleteId))
      setDeleteId(null)
    } catch (err) {
      console.error('Failed to delete image:', err)
    } finally {
      setDeleting(false)
    }
  }

  if (loading) return <LoadingSpinner className="mt-20" />

  return (
    <div>
      <PageHeader
        title="Gallery"
        description="Manage photo gallery"
        actions={
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-primary rounded-lg hover:bg-primary-hover cursor-pointer transition-colors">
            <Plus size={16} />
            {uploading ? 'Uploading...' : 'Upload Photo'}
            <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
          </label>
        }
      />

      {images.length === 0 ? (
        <EmptyState title="No photos" description="No photos have been uploaded yet." />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <div key={img.id} className="group relative rounded-xl overflow-hidden border border-gray-200 bg-white">
              <div className="aspect-square bg-gray-100 flex items-center justify-center">
                {img.url ? (
                  <img src={img.url} alt={img.caption || ''} className="w-full h-full object-cover" />
                ) : (
                  <Image size={32} className="text-gray-300" />
                )}
              </div>
              <button
                onClick={() => setDeleteId(img.id)}
                className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Photo"
        message="Are you sure you want to delete this photo?"
        loading={deleting}
      />
    </div>
  )
}
