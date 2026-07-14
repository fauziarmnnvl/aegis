import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AssessmentProvider } from './context/AssessmentContext'
import PublicLayout from './layouts/PublicLayout'
import AdminAuthLayout from './layouts/AdminAuthLayout'
import AdminLayout from './layouts/AdminLayout'

import LandingPage from './pages/LandingPage'
import PanduanPage from './pages/PanduanPage'

// Public pages
import HomePage from './pages/public/HomePage'
import AssessmentWizardPage from './pages/public/AssessmentWizardPage'
import ResultPage from './pages/public/ResultPage'
import LocalHistoryPage from './pages/public/LocalHistoryPage'
import HistoryDetailPage from './pages/public/HistoryDetailPage'

// Admin pages
import AdminLoginPage from './pages/admin/AdminLoginPage'
import AdminDashboard from './pages/admin/AdminDashboard'
import KnowledgeBasePage from './pages/admin/KnowledgeBasePage'
import RegionalDataPage from './pages/admin/RegionalDataPage'
import AssessmentDataPage from './pages/admin/AssessmentDataPage'
import AdminProfilePage from './pages/admin/AdminProfilePage'

import { Toaster } from 'react-hot-toast'

function App() {
  return (
    <AssessmentProvider>
      <Toaster />
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/panduan" element={<PanduanPage />} />
            <Route path="/beranda" element={<HomePage />} />
            <Route path="/cek-risiko" element={<AssessmentWizardPage />} />
            <Route path="/hasil" element={<ResultPage />} />
            <Route path="/riwayat" element={<LocalHistoryPage />} />
            <Route path="/riwayat/:id" element={<HistoryDetailPage />} />
          </Route>

          <Route element={<AdminAuthLayout />}>
            <Route path="/masuk" element={<AdminLoginPage />} />
          </Route>

          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/pengetahuan" element={<KnowledgeBasePage />} />
            <Route path="/admin/wilayah" element={<RegionalDataPage />} />
            <Route path="/admin/penilaian" element={<AssessmentDataPage />} />
            <Route path="/admin/profil" element={<AdminProfilePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AssessmentProvider>
  )
}

export default App
