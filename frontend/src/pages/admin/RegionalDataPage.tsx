import { useEffect, useState } from 'react'
import { listAdminRegions, updateRegion } from '../../services/adminDataService'

interface Region {
  code: string
  province: string
  city_or_regency: string
}

const RegionalDataPage = () => {
  const [regions, setRegions] = useState<Region[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<string | null>(null)
  const [editProvince, setEditProvince] = useState('')
  const [editCity, setEditCity] = useState('')
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    listAdminRegions()
      .then(setRegions)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  const filtered = search
    ? regions.filter((r) =>
        r.province.toLowerCase().includes(search.toLowerCase()) ||
        r.city_or_regency.toLowerCase().includes(search.toLowerCase())
      )
    : regions

  const startEdit = (r: Region) => {
    setEditing(r.code)
    setEditProvince(r.province)
    setEditCity(r.city_or_regency)
  }

  const saveEdit = async (code: string) => {
    try {
      await updateRegion(code, { province: editProvince, city_or_regency: editCity })
      setRegions((prev) => prev.map((r) => r.code === code ? { ...r, province: editProvince, city_or_regency: editCity } : r))
      setEditing(null)
    } catch (e: any) {
      setError(e.message)
    }
  }

  if (loading) return <div className="text-sm text-navy-40 py-8">Memuat...</div>

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-h2 text-navy">Data Wilayah</h1>
        <p className="text-body text-navy-70 mt-1">{regions.length} wilayah terdaftar</p>
      </div>

      {error && <p className="text-xs text-orange-primary mb-4">{error}</p>}

      <div className="mb-4">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari provinsi atau kabupaten..."
          className="w-full max-w-sm px-3 py-2 text-xs border border-border rounded-md bg-bg-card text-navy focus:outline-none focus:border-orange-primary"
        />
      </div>

      <div className="rounded-xl border border-border bg-bg-card overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border/40 text-navy-40">
              <th className="text-left px-4 py-3 font-medium">Kode</th>
              <th className="text-left px-4 py-3 font-medium">Provinsi</th>
              <th className="text-left px-4 py-3 font-medium">Kabupaten/Kota</th>
              <th className="px-4 py-3 w-20" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.code} className="border-b border-border/20 hover:bg-bg-subtle/50">
                <td className="px-4 py-3 text-navy-40 font-mono">{r.code}</td>
                {editing === r.code ? (
                  <>
                    <td className="px-4 py-2">
                      <input value={editProvince} onChange={(e) => setEditProvince(e.target.value)} className="w-full px-2 py-1 text-xs border border-border rounded bg-bg-card text-navy" />
                    </td>
                    <td className="px-4 py-2">
                      <input value={editCity} onChange={(e) => setEditCity(e.target.value)} className="w-full px-2 py-1 text-xs border border-border rounded bg-bg-card text-navy" />
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex gap-2">
                        <button onClick={() => saveEdit(r.code)} className="text-xs text-orange-primary font-medium">Simpan</button>
                        <button onClick={() => setEditing(null)} className="text-xs text-navy-40">Batal</button>
                      </div>
                    </td>
                  </>
                ) : (
                  <>
                    <td className="px-4 py-3 text-navy-70">{r.province}</td>
                    <td className="px-4 py-3 text-navy-70">{r.city_or_regency}</td>
                    <td className="px-4 py-3">
                      <button onClick={() => startEdit(r)} className="text-xs text-navy-40 hover:text-orange-primary transition-colors">Edit</button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 && !loading && (
        <p className="text-sm text-navy-40 text-center py-8">Wilayah tidak ditemukan</p>
      )}
    </div>
  )
}

export default RegionalDataPage
