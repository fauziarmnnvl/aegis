import { Outlet, useLocation } from 'react-router-dom'
import PublicNavbar from '../components/PublicNavbar'
import PublicFooter from '../components/PublicFooter'

const PublicLayout = () => {
  const { pathname } = useLocation()
  const isLanding = pathname === '/'
  const isResult = pathname.startsWith('/hasil')
  const isHistoryDetail = pathname.startsWith('/riwayat/') && pathname.length > '/riwayat/'.length

  return (
    <div className="min-h-screen bg-bg-base">
      <PublicNavbar />
      <main className={isLanding ? '' : 'pt-20'} id="main-content">
        <Outlet />
      </main>
      {!isLanding && !isResult && !isHistoryDetail && <PublicFooter />}
    </div>
  )
}

export default PublicLayout
