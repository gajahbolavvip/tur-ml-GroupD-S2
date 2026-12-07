'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { BUCKET } from '@/lib/constants'

const TYPES = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' }
const MAX_BYTES = 2 * 1024 * 1024

export default function ImageUploader({ value, onChange, folder }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleFile(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')

    const ext = TYPES[file.type]
    if (!ext) return setError('Format harus PNG, JPG, atau WebP.')
    if (file.size > MAX_BYTES) return setError('Ukuran file maksimal 2 MB.')

    setBusy(true)
    const sb = createClient()
    const path = `${folder}/${crypto.randomUUID()}.${ext}`
    const { error: uploadError } = await sb.storage
      .from(BUCKET)
      .upload(path, file, { contentType: file.type, cacheControl: '31536000' })
    setBusy(false)

    if (uploadError) return setError(`Upload gagal: ${uploadError.message}`)
    onChange(sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl)
  }

  return (
    <div>
      <div className="flex items-center gap-4">
        {value ? (
          <img src={value} alt="Pratinjau" className="h-20 w-20 rounded-lg bg-ink-700 object-contain" />
        ) : (
          <span className="flex h-20 w-20 items-center justify-center rounded-lg border border-dashed border-ink-500 text-xs text-slate-500">
            Kosong
          </span>
        )}
        <div className="flex flex-col gap-2">
          <label className={`btn btn-ghost cursor-pointer ${busy ? 'pointer-events-none opacity-50' : ''}`}>
            {busy ? 'Mengunggah…' : value ? 'Ganti gambar' : 'Pilih gambar'}
            <input type="file" accept="image/png,image/jpeg,image/webp" className="hidden" onChange={handleFile} />
          </label>
          {value && !busy && (
            <button type="button" className="btn btn-danger" onClick={() => onChange('')}>
              Hapus gambar
            </button>
          )}
        </div>
      </div>
      {error && <p className="mt-2 text-xs text-red-300">{error}</p>}
    </div>
  )
}
