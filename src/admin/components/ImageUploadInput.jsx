import { useState } from 'react'
import { apiClient } from '../../api/client'

function ImageUploadInput({ label, value, onChange, placeholder = 'Image URL' }) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const formData = new FormData()
    formData.append('image', file)

    setUploading(true)
    setError('')

    try {
      const data = await apiClient.post('/admin/upload', formData)
      onChange(data.url)
    } catch (err) {
      setError(err.message || 'Upload failed')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  return (
    <div className="space-y-2">
      <label className="text-sm text-[var(--text-muted)]">{label}</label>
      <input className="input-control" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      <div className="flex flex-wrap items-center gap-3">
        <label className="btn-outline cursor-pointer">
          {uploading ? 'Uploading...' : 'Upload Local Image'}
          <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
        </label>
        {error ? <span className="text-sm text-rose-300">{error}</span> : <span className="text-xs text-[var(--text-muted)]">Upload or paste URL</span>}
      </div>
      {value ? <img src={value} alt={label} className="h-24 w-24 rounded-xl object-cover" /> : null}
    </div>
  )
}

export default ImageUploadInput
