import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'

const Layout = () => {
  return (
    <div className="min-h-screen bg-notion-bg-secondary">
      <Navbar />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-7xl animate-fade-in">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout
