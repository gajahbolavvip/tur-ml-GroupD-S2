'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { isoToWibInput, wibInputToIso } from '@/lib/format'
import { TIEBREAKERS } from '@/lib/constants'
import ImageUploader from './ImageUploader'

/* ---------- komponen kecil yang dipakai halaman admin ---------- */

export function Thumb({ url }) {
  if (!url) return <span className="text-slate-500">-</span>
  return <img src={url} alt="" className="h-10 w-10 rounded-lg bg-ink-700 object-cover" />
}

const BADGE_TONES = {
  slate: 'bg-ink-600 text-slate-200',
  green: 'bg-emerald-500/15 text-emerald-300',
  red: 'bg-red-500/15 text-red-300',
  gold: 'bg-brand/15 text-brand',
}

export function Badge({ children, tone = 'slate' }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${BADGE_TONES[tone]}`}>{children}</span>
  )
}

/* ---------- pembantu ---------- */

function friendlyError(err) {
  if (!err) return ''
  switch (err.code) {
    case '23503':
      return 'Data ini masih dipakai data lain (misalnya tim yang masih punya pertandingan). Hapus atau ubah data terkait terlebih dahulu.'
    case '23505':
      return 'Data sudah ada (nama ganda, atau kombinasi yang harus unik).'
    case '23514':
      return 'Data tidak memenuhi aturan (misalnya Tim A dan Tim B sama, atau tim belum diisi untuk pertandingan liga).'
    case '42501':
      return 'Akses ditolak. Pastikan kamu login sebagai admin.'
    default:
      return err.message || 'Terjadi kesalahan.'
  }
}

const isEmpty = (v) => v === null || v === undefined || v === ''

function normalizeOptions(options = []) {
  return options.map((o) => (typeof o === 'object' ? o : { value: o, label: o }))
}

function initialValues(fields, row) {
  const values = {}
  for (const f of fields) {
    if (row) {
      const raw = row[f.name]
      if (f.type === 'datetime') values[f.name] = isoToWibInput(raw)
      else if (f.type === 'checkbox') values[f.name] = !!raw
      else if (f.type === 'tiebreaker') values[f.name] = Array.isArray(raw) ? raw : []
      else values[f.name] = raw ?? ''
    } else if (f.type === 'checkbox') {
      values[f.name] = f.default ?? false
    } else if (f.type === 'tiebreaker') {
      values[f.name] = f.default ?? ['game_diff', 'game_wins', 'head_to_head']
    } else {
      values[f.name] = f.default ?? ''
    }
  }
  return values
}

function buildPayload(fields, values) {
  const payload = {}
  for (const f of fields) {
    let v = values[f.name]
    if (f.type === 'checkbox') {
      v = !!v
    } else if (f.type === 'tiebreaker') {
      v = Array.isArray(v) ? [...new Set(v.filter(Boolean))] : []
    } else if (isEmpty(v)) {
      v = null
    } else if (f.type === 'number' || f.numeric) {
      v = Number(v)
    } else if (f.type === 'datetime') {
      v = wibInputToIso(v)
    }
    payload[f.name] = v
  }
  return payload
}

/* ---------- input per tipe field ---------- */

function FieldInput({ field, value, onChange, options, selfId }) {
  const common = {
    id: field.name,
    className: 'input',
    value: value ?? '',
    onChange: (e) => onChange(e.target.value),
  }

  switch (field.type) {
    case 'textarea':
      return <textarea {...common} rows={field.rows || 5} placeholder={field.placeholder} />
    case 'number':
      return (
        <input
          {...common}
          type="number"
          min={field.min}
          max={field.max}
          step={field.step || 1}
          placeholder={field.placeholder}
        />
      )
    case 'date':
      return <input {...common} type="date" />
    case 'datetime':
      return <input {...common} type="datetime-local" />
    case 'checkbox':
      return (
        <label className="flex items-center gap-2">
          <input
            id={field.name}
            type="checkbox"
            checked={!!value}
            onChange={(e) => onChange(e.target.checked)}
            className="h-4 w-4 accent-brand"
          />
          <span className="text-sm text-slate-300">{field.checkboxLabel || 'Ya'}</span>
        </label>
      )
    case 'select':
      return (
        <select {...common}>
          {!field.required && <option value="">— Pilih —</option>}
          {normalizeOptions(field.options).map((o) => (
            <option key={String(o.value)} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )
    case 'relation': {
      const list = (options || []).filter((o) => !(field.relation?.excludeSelf && o.value === selfId))
      return (
        <select {...common}>
          <option value="">{field.required ? '— Pilih —' : '— Belum ditentukan —'}</option>
          {list.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      )
    }
    case 'image':
      return <ImageUploader value={value} onChange={onChange} folder={field.folder || 'misc'} />
    case 'tiebreaker': {
      const current = Array.isArray(value) ? value : []
      return (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="w-24 shrink-0 text-xs text-slate-400">Prioritas {i + 1}</span>
              <select
                className="input"
                value={current[i] || ''}
                onChange={(e) => {
                  const next = [0, 1, 2].map((n) => current[n] || '')
                  next[i] = e.target.value
                  onChange(next)
                }}
              >
                <option value="">— tidak dipakai —</option>
                {Object.entries(TIEBREAKERS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      )
    }
    default:
      return <input {...common} type="text" placeholder={field.placeholder} />
  }
}

/* ---------- komponen utama ---------- */

export default function CrudManager({
  title,
  description,
  table,
  select = '*',
  scope = 'none', // 'none' | 'tournament' | { via: 'teams' }
  fixed = {},
  orderBy = [{ column: 'created_at', ascending: false }],
  fields,
  columns,
  rowLabel,
  emptyText = 'Belum ada data.',
}) {
  const sb = useMemo(() => createClient(), [])
  const needsTournament = scope !== 'none'

  const [tournaments, setTournaments] = useState([])
  const [tid, setTid] = useState('')
  const [rows, setRows] = useState([])
  const [rels, setRels] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(null) // { id, values }
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  // Props terbaru disimpan di ref agar fungsi load tidak berubah tiap render.
  const cfg = useRef({})
  cfg.current = { table, select, scope, fixed, orderBy, fields }

  useEffect(() => {
    if (!needsTournament) return
    let cancelled = false
    ;(async () => {
      const { data, error: err } = await sb
        .from('tournaments')
        .select('id, name, is_active')
        .order('created_at', { ascending: false })
      if (cancelled) return
      if (err) {
        setError(friendlyError(err))
        setLoading(false)
        return
      }
      setTournaments(data || [])
      const initial = (data || []).find((t) => t.is_active) || (data || [])[0]
      setTid(initial?.id || '')
      if (!initial) setLoading(false)
    })()
    return () => {
      cancelled = true
    }
  }, [needsTournament, sb])

  const load = useCallback(async () => {
    const c = cfg.current
    setLoading(true)
    setError('')

    let q = sb.from(c.table).select(c.select)
    if (c.scope === 'tournament') q = q.eq('tournament_id', tid)
    if (c.scope?.via) q = q.eq(`${c.scope.via}.tournament_id`, tid)
    Object.entries(c.fixed).forEach(([k, v]) => {
      q = q.eq(k, v)
    })
    c.orderBy.forEach((o) => {
      q = q.order(o.column, { ascending: o.ascending ?? true, nullsFirst: o.nullsFirst })
    })

    const relFields = c.fields.filter((f) => f.relation)
    const relQueries = relFields.map((f) => {
      const r = f.relation
      let rq = sb.from(r.table).select(r.select || '*')
      if (r.scoped) rq = rq.eq('tournament_id', tid)
      Object.entries(r.filter || {}).forEach(([k, v]) => {
        rq = rq.eq(k, v)
      })
      return rq
    })

    const [rowsRes, ...relRes] = await Promise.all([q, ...relQueries])

    if (rowsRes.error) setError(friendlyError(rowsRes.error))
    else setRows(rowsRes.data || [])

    const next = {}
    relFields.forEach((f, i) => {
      next[f.name] = (relRes[i].data || [])
        .map((row) => ({ value: row.id, label: f.relation.label(row) }))
        .sort((a, b) => a.label.localeCompare(b.label))
    })
    setRels(next)
    setLoading(false)
  }, [sb, tid])

  useEffect(() => {
    if (needsTournament && !tid) return
    load()
  }, [needsTournament, tid, load])

  function openCreate() {
    setFormError('')
    setForm({ id: null, values: initialValues(fields, null) })
  }

  function openEdit(row) {
    setFormError('')
    setForm({ id: row.id, values: initialValues(fields, row) })
  }

  function setValue(name, value) {
    setForm((prev) => ({ ...prev, values: { ...prev.values, [name]: value } }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setFormError('')

    for (const f of fields) {
      if (f.required && f.type !== 'checkbox' && isEmpty(form.values[f.name])) {
        setFormError(`${f.label} wajib diisi.`)
        return
      }
    }

    const payload = buildPayload(fields, form.values)
    setSaving(true)
    let result
    if (form.id) {
      result = await sb.from(table).update(payload).eq('id', form.id).select('id')
    } else {
      const insertPayload = { ...payload, ...fixed }
      if (scope === 'tournament') insertPayload.tournament_id = tid
      // Kolom kosong dibuang agar default database berlaku (mis. published_at).
      Object.keys(insertPayload).forEach((k) => {
        if (insertPayload[k] === null) delete insertPayload[k]
      })
      result = await sb.from(table).insert(insertPayload).select('id')
    }
    setSaving(false)

    if (result.error) {
      setFormError(friendlyError(result.error))
      return
    }
    if (!result.data || result.data.length === 0) {
      setFormError('Perubahan tidak tersimpan. Pastikan kamu login sebagai admin.')
      return
    }
    setForm(null)
    await load()
  }

  async function handleDelete(row) {
    const label = rowLabel ? rowLabel(row) : 'data ini'
    if (!window.confirm(`Hapus "${label}"? Tindakan ini tidak bisa dibatalkan.`)) return
    setError('')
    const { data, error: err } = await sb.from(table).delete().eq('id', row.id).select('id')
    if (err) {
      setError(friendlyError(err))
      return
    }
    if (!data || data.length === 0) {
      setError('Data tidak terhapus. Pastikan kamu login sebagai admin.')
      return
    }
    await load()
  }

  const noTournament = needsTournament && !loading && tournaments.length === 0

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">{title}</h1>
          {description && <p className="mt-1 max-w-2xl text-sm text-slate-400">{description}</p>}
        </div>
        <button className="btn btn-primary" onClick={openCreate} disabled={noTournament}>
          + Tambah
        </button>
      </div>

      {needsTournament && tournaments.length > 0 && (
        <div className="mb-4 flex items-center gap-3">
          <label className="label !mb-0" htmlFor="tournament-select">
            Turnamen
          </label>
          <select
            id="tournament-select"
            className="input max-w-xs"
            value={tid}
            onChange={(e) => setTid(e.target.value)}
          >
            {tournaments.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
                {t.is_active ? ' (aktif)' : ''}
              </option>
            ))}
          </select>
        </div>
      )}

      {error && <p className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}

      {noTournament ? (
        <div className="card p-8 text-center text-slate-400">
          Belum ada turnamen. Buat turnamen terlebih dahulu di menu <strong className="text-white">Turnamen</strong>.
        </div>
      ) : loading ? (
        <div className="card p-8 text-center text-slate-400">Memuat data…</div>
      ) : rows.length === 0 ? (
        <div className="card p-8 text-center text-slate-400">{emptyText}</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-ink-600/60">
              <tr>
                {columns.map((c) => (
                  <th key={c.label} className="th">
                    {c.label}
                  </th>
                ))}
                <th className="th text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-600/40">
              {rows.map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => (
                    <td key={c.label} className="px-3 py-3 align-middle">
                      {c.render ? c.render(row) : row[c.key] ?? '-'}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-3 py-3 text-right">
                    <button className="btn btn-ghost mr-2 px-3 py-1.5" onClick={() => openEdit(row)}>
                      Ubah
                    </button>
                    <button className="btn btn-danger px-3 py-1.5" onClick={() => handleDelete(row)}>
                      Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {form && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4">
          <form onSubmit={handleSubmit} className="card my-8 w-full max-w-xl p-5 sm:p-6">
            <h2 className="mb-5 text-lg font-bold text-white">
              {form.id ? 'Ubah' : 'Tambah'} {title}
            </h2>
            <div className="space-y-4">
              {fields.map((f) => (
                <div key={f.name}>
                  <label className="label" htmlFor={f.name}>
                    {f.label}
                    {f.required ? ' *' : ''}
                  </label>
                  <FieldInput
                    field={f}
                    value={form.values[f.name]}
                    onChange={(v) => setValue(f.name, v)}
                    options={rels[f.name]}
                    selfId={form.id}
                  />
                  {f.help && <p className="mt-1 text-xs text-slate-500">{f.help}</p>}
                </div>
              ))}
            </div>

            {formError && <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-300">{formError}</p>}

            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn btn-ghost" onClick={() => setForm(null)} disabled={saving}>
                Batal
              </button>
              <button className="btn btn-primary" disabled={saving}>
                {saving ? 'Menyimpan…' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
