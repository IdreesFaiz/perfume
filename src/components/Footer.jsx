import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { apiClient } from '../api/client'

function Footer() {
  const [site, setSite] = useState({ companyName: 'XYZ Games Studio', footerText: 'Building immersive mobile games for the next generation.' })

  useEffect(() => {
    apiClient.get('/public/site').then(setSite).catch(() => null)
  }, [])

  return (
    <footer className="border-t border-white/10 bg-black/20">
      <div className="mx-auto flex w-full max-w-7xl flex-col justify-between gap-6 px-4 py-8 sm:px-6 md:flex-row lg:px-8">
        <div>
          <p className="font-heading text-white">{site.companyName || 'XYZ Games Studio'}</p>
          <p className="text-sm text-[var(--text-muted)]">{site.footerText || 'Building immersive mobile games for the next generation.'}</p>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--text-muted)]">
          <Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
          <Link to="/terms-and-conditions" className="hover:text-white">Terms & Conditions</Link>
          <Link to="/support" className="hover:text-white">Support</Link>
          <Link to="/contact" className="hover:text-white">Contact</Link>
        </div>
      </div>
    </footer>
  )
}

export default Footer
