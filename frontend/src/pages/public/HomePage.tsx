import { Link } from 'react-router-dom'

const HomePage = () => {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="text-center max-w-lg">
        <h2 className="text-h2 text-navy">Selamat datang di Aegis</h2>
        <p className="mt-4 text-body text-navy-70">
          Pilih wilayah dan jenis bencana untuk melihat gambaran risikonya.
        </p>
        <Link
          to="/cek-risiko"
          className="inline-flex mt-6 px-5 py-2.5 bg-orange-primary text-white font-semibold rounded-md"
        >
          Mulai Cek Risiko
        </Link>
      </div>
    </div>
  )
}

export default HomePage
