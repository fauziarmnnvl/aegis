import { useEffect, useState } from 'react'
import { listAssessments, deleteAssessment } from '../../services/adminDataService'

const AssessmentDataPage = () => {
  const [assessments, setAssessments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null)

  const load = () => {
    setLoading(true)
    listAssessments()
      .then(setAssessments)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id: number) => {
    try {
      await deleteAssessment(id)
      setAssessments((prev) => prev.filter((a) => a.id !== id))
      setDeleteConfirm(null)
    } catch (e: any) {
      setError(e.message)
    }
  }

  if (loading) return <div className="text-sm text-navy-40 py-8">Memuat...</div>

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-h2 text-navy">Data Penilaian</h1>
        <p className="text-body text-navy-70 mt-1">{assessments.length} penilaian tersimpan</p>
      </div>

      {error && <p className="text-xs text-orange-primary mb-4">{error}</p>}

      <div className="rounded-xl border border-border bg-bg-card overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border/40 text-navy-40">
              <th className="text-left px-4 py-3 font-medium">ID</th>
              <th className="text-left px-4 py-3 font-medium">Wilayah</th>
              <th className="text-left px-4 py-3 font-medium">Tipe Bencana</th>
              <th className="text-left px-4 py-3 font-medium">Skor Risiko</th>
              <th className="text-left px-4 py-3 font-medium">Tanggal</th>
              <th className="px-4 py-3 w-16" />
            </tr>
          </thead>
          <tbody>
            {assessments.map((a) => (
              <tr key={a.id} className="border-b border-border/20 hover:bg-bg-subtle/50">
                <td className="px-4 py-3 text-navy-40 font-mono">{a.id}</td>
                <td className="px-4 py-3 text-navy-70">{a.region_name}</td>
                <td className="px-4 py-3 text-navy-70">{a.disaster_type_id}</td>
                <td className="px-4 py-3">
                  <span className={`font-semibold ${
                    a.risk_index >= 75 ? 'text-risk-vhigh' : a.risk_index >= 50 ? 'text-risk-high' : a.risk_index >= 25 ? 'text-risk-med' : 'text-risk-low'
                  }`}>
                    {a.risk_index?.toFixed(1)}
                  </span>
                </td>
                <td className="px-4 py-3 text-navy-40">
                  {a.created_at ? new Date(a.created_at).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => setDeleteConfirm(a.id)}
                    className="text-navy-30 hover:text-orange-primary transition-colors"
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {assessments.length === 0 && !loading && (
        <p className="text-sm text-navy-40 text-center py-8">Belum ada penilaian</p>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
          <div className="bg-bg-card rounded-xl border border-border p-6 max-w-sm w-full shadow-lg">
            <p className="text-sm text-navy mb-4">Hapus penilaian ini?</p>
            <div className="flex gap-3 justify-end">
              <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-sm text-navy-70 border border-border rounded-lg hover:bg-bg-subtle">Batal</button>
              <button onClick={() => handleDelete(deleteConfirm)} className="px-4 py-2 text-sm text-white bg-orange-primary rounded-lg hover:opacity-90">Hapus</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AssessmentDataPage
