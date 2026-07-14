import { useState, useEffect } from 'react'
import { fetchMe, updateProfile, changePassword } from '../../services/adminAuthService'
import type { AdminUser } from '../../types'

const AdminProfilePage = () => {
  const [user, setUser] = useState<AdminUser | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchMe().then((u) => {
      setUser(u)
      setName(u.name)
      setEmail(u.email)
    })
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setMessage('')
    try {
      const updated = await updateProfile({ name, email })
      setUser(updated)
      setMessage('Profil diperbarui')
    } catch (e: any) {
      setMessage(e.message)
    }
    setSaving(false)
  }

  const handleChangePassword = async () => {
    setChangingPassword(true)
    setMessage('')
    try {
      await changePassword(currentPassword, newPassword)
      setMessage('Password berhasil diubah')
      setCurrentPassword('')
      setNewPassword('')
    } catch (e: any) {
      setMessage(e.message)
    }
    setChangingPassword(false)
  }

  if (!user) return <div className="text-sm text-navy-40 py-8">Memuat...</div>

  return (
    <div className="max-w-lg">
      <div className="mb-6">
        <h1 className="text-h2 text-navy">Profil Admin</h1>
        <p className="text-body text-navy-70 mt-1">Kelola informasi akun</p>
      </div>

      {message && (
        <p className={`text-xs mb-4 ${message.includes('gagal') || message.includes('salah') ? 'text-orange-primary' : 'text-green-primary'}`}>
          {message}
        </p>
      )}

      <div className="space-y-5">
        <div>
          <label className="text-xs text-navy-70 font-medium block mb-1">Nama</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm border border-border rounded-md bg-bg-card text-navy focus:outline-none focus:border-orange-primary" />
        </div>
        <div>
          <label className="text-xs text-navy-70 font-medium block mb-1">Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 text-sm border border-border rounded-md bg-bg-card text-navy focus:outline-none focus:border-orange-primary" />
        </div>
        <button onClick={handleSave} disabled={saving} className="px-5 py-2 bg-orange-primary text-white text-sm font-semibold rounded-md hover:opacity-90 disabled:opacity-50">
          {saving ? 'Menyimpan...' : 'Simpan'}
        </button>
      </div>

      <hr className="my-8 border-border/50" />

      <div className="space-y-5">
        <h3 className="text-sm font-semibold text-navy">Ubah Password</h3>
        <div>
          <label className="text-xs text-navy-70 font-medium block mb-1">Password Saat Ini</label>
          <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="w-full px-3 py-2 text-sm border border-border rounded-md bg-bg-card text-navy focus:outline-none focus:border-orange-primary" />
        </div>
        <div>
          <label className="text-xs text-navy-70 font-medium block mb-1">Password Baru</label>
          <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full px-3 py-2 text-sm border border-border rounded-md bg-bg-card text-navy focus:outline-none focus:border-orange-primary" />
        </div>
        <button onClick={handleChangePassword} disabled={changingPassword || !currentPassword || !newPassword} className="px-5 py-2 bg-orange-primary text-white text-sm font-semibold rounded-md hover:opacity-90 disabled:opacity-50">
          {changingPassword ? 'Memproses...' : 'Ubah Password'}
        </button>
      </div>
    </div>
  )
}

export default AdminProfilePage
