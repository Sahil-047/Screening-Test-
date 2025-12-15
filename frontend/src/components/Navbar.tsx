import { Link } from 'react-router-dom'
import { useState, useEffect } from 'react'

const Navbar = () => {
  const [organizationSlug, setOrganizationSlug] = useState(() => 
    localStorage.getItem('organizationSlug') || 'acme-corp'
  )

  useEffect(() => {
    localStorage.setItem('organizationSlug', organizationSlug)
  }, [organizationSlug])

  const organizations = [
    { slug: 'acme-corp', name: 'Acme Corporation', icon: '🏢' },
    { slug: 'techstart', name: 'TechStart Inc', icon: '🚀' },
  ]

  const currentOrg = organizations.find(org => org.slug === organizationSlug)

  return (
    <nav className="bg-notion-bg border-b border-notion-border sticky top-0 z-40 backdrop-blur-sm bg-opacity-95">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Navigation */}
          <div className="flex items-center space-x-8">
            <Link to="/dashboard" className="flex items-center space-x-3 group">
              <div className="transition-transform duration-200 hover:scale-105 hover:rotate-6">
                <svg className="w-8 h-8 text-notion-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <span className="text-xl font-bold text-notion-text group-hover:text-notion-accent transition-colors duration-200">
                ProjectHub
              </span>
            </Link>
            
            <div className="hidden md:flex space-x-1">
              <Link to="/dashboard">
                <div className="text-notion-text hover:text-notion-accent hover:bg-notion-bg-hover px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 active:scale-95">
                  Dashboard
                </div>
              </Link>
            </div>
          </div>

          {/* Organization Selector */}
          <div className="flex items-center space-x-4">
            <div className="relative transition-transform duration-200 hover:scale-105">
              <select
                value={organizationSlug}
                onChange={(e) => {
                  setOrganizationSlug(e.target.value)
                  window.location.reload() // Reload to fetch new org data
                }}
                className="appearance-none px-4 py-2 pr-10 border border-notion-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-notion-accent bg-notion-bg text-notion-text font-medium hover:border-gray-300 transition-all duration-200 cursor-pointer"
              >
                {organizations.map((org) => (
                  <option key={org.slug} value={org.slug}>
                    {org.icon} {org.name}
                  </option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <svg className="w-4 h-4 text-notion-text-tertiary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            {/* Current org indicator */}
            {currentOrg && (
              <div className="hidden sm:flex items-center space-x-2 bg-notion-bg-hover px-3 py-2 rounded-md">
                <span className="text-lg">{currentOrg.icon}</span>
                <span className="text-sm text-notion-text-secondary">Active</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
