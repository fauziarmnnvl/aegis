import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listDisasterTypes, listVariables, listRules, listRiskCategories, listQuestions, listAdminRegions, listAssessments } from '../../services/adminDataService'

const AdminDashboard = () => {
  const [stats, setStats] = useState<any>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      listDisasterTypes().then((d) => ({ key: 'types', data: d, label: 'Jenis Bencana' })),
      listVariables().then((d) => ({ key: 'variables', data: d, label: 'Variabel' })),
      listRules().then((d) => ({ key: 'rules', data: d, label: 'Aturan Fuzzy' })),
      listRiskCategories().then((d) => ({ key: 'categories', data: d, label: 'Kategori Risiko' })),
      listQuestions().then((d) => ({ key: 'questions', data: d, label: 'Pertanyaan' })),
      listAdminRegions().then((d) => ({ key: 'regions', data: d, label: 'Wilayah' })),
      listAssessments().then((d) => ({ key: 'assessments', data: d, label: 'Penilaian' })),
    ])
      .then((results) => {
        const s: any = {}
        for (const r of results) {
          s[r.key] = { count: r.data.length, label: r.label, data: r.data }
        }
        setStats(s)
      })
      .finally(() => setLoading(false))
  }, [])

  const sections = [
    { key: 'types', path: '/admin/pengetahuan', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' },
    { key: 'variables', path: '/admin/pengetahuan', icon: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4' },
    { key: 'rules', path: '/admin/pengetahuan', icon: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z' },
    { key: 'questions', path: '/admin/pengetahuan', icon: 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z' },
    { key: 'regions', path: '/admin/wilayah', icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z' },
    { key: 'assessments', path: '/admin/penilaian', icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' },
  ]

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-h2 text-navy">Dashboard</h1>
        <p className="text-body text-navy-70 mt-1">Ringkasan sistem penilaian risiko</p>
      </div>

      {loading ? (
        <div className="text-sm text-navy-40">Memuat...</div>
      ) : (
        <div className="space-y-6">
          {/* Hierarchy overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sections.map(({ key, path, icon }) => {
              const s = stats[key]
              if (!s) return null
              return (
                <Link
                  key={key}
                  to={path}
                  className="block p-5 rounded-xl border border-border bg-bg-card hover:border-orange-light transition-colors"
                >
                  <div className="flex items-start gap-4">
                    <svg className="w-8 h-8 text-navy-30 flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d={icon} />
                    </svg>
                    <div>
                      <p className="text-2xl font-bold text-navy">{s.count}</p>
                      <p className="text-sm text-navy-70 mt-0.5">{s.label}</p>
                      <p className="text-xs text-navy-40 mt-1">
                        {key === 'types' && 'Jenis bencana yang dikelola'}
                        {key === 'variables' && 'Variabel input fuzzy'}
                        {key === 'rules' && 'Aturan inferensi Tsukamoto'}
                        {key === 'categories' && 'Kategori output risiko'}
                        {key === 'questions' && 'Pertanyaan penilaian'}
                        {key === 'regions' && 'Wilayah yang terdaftar'}
                        {key === 'assessments' && 'Penilaian yang tersimpan'}
                      </p>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>

          {/* Recent assessments */}
          {stats.assessments && stats.assessments.count > 0 && (
            <div className="rounded-xl border border-border bg-bg-card overflow-hidden">
              <div className="px-5 py-4 border-b border-border/50 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-navy">Penilaian Terbaru</h3>
                <Link to="/admin/penilaian" className="text-xs text-orange-primary font-medium hover:underline">Lihat semua</Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border/30 text-navy-40">
                      <th className="text-left px-5 py-3 font-medium">Wilayah</th>
                      <th className="text-left px-5 py-3 font-medium">Tipe Bencana</th>
                      <th className="text-left px-5 py-3 font-medium">Skor</th>
                      <th className="text-left px-5 py-3 font-medium">Tanggal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.assessments.data.slice(0, 5).map((a: any) => (
                      <tr key={a.id} className="border-b border-border/20 hover:bg-bg-subtle/50">
                        <td className="px-5 py-3 text-navy">{a.region_name}</td>
                        <td className="px-5 py-3 text-navy-70">{a.disaster_type_id}</td>
                        <td className="px-5 py-3 font-medium text-navy">{a.risk_index?.toFixed(1)}</td>
                        <td className="px-5 py-3 text-navy-40">{a.created_at ? new Date(a.created_at).toLocaleDateString('id-ID') : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
