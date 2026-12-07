'use client'

export default function GlobalError({ reset }) {
  return (
    <div className="container-page py-24 text-center">
      <h1 className="heading">Terjadi kesalahan</h1>
      <p className="mt-3 text-slate-400">
        Data belum bisa dimuat. Periksa koneksi internet atau konfigurasi Supabase, lalu coba lagi.
      </p>
      <button onClick={() => reset()} className="btn btn-primary mt-6">
        Coba lagi
      </button>
    </div>
  )
}
