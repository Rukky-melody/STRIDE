'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { 
  faUserPlus, 
  faUsers, 
  faUserGear, 
  faFileLines, 
  faKey, 
  faGraduationCap, 
  faRightFromBracket, 
  faBars, 
  faXmark 
} from '@fortawesome/free-solid-svg-icons'

const navItems = [
  { name: 'Admissions Queue', href: '/dashboard/superadmin/admissions', icon: faUserPlus },
  { name: 'Students Directory', href: '/dashboard/superadmin/students', icon: faUsers },
  { name: 'Staff Management', href: '/dashboard/superadmin/staff', icon: faUserGear },
  { name: 'Class Management', href: '/dashboard/superadmin/classes', icon: faGraduationCap },
  { name: 'Academic Results', href: '/dashboard/superadmin/results', icon: faFileLines },
  { name: 'Change Password', href: '/dashboard/superadmin/change-password', icon: faKey },
]

export default function SuperadminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  return (
    <div className="h-screen bg-slate-50 flex overflow-hidden">
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 
        transform transition-transform duration-200 ease-in-out flex flex-col
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 flex items-center gap-3 border-b border-slate-100 shrink-0">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-md shadow-blue-500/20 text-white">
            <FontAwesomeIcon icon={faGraduationCap} className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 text-lg leading-tight">Superadmin</h2>
            <p className="text-xs text-slate-500 font-medium">Christar Crowns</p>
          </div>
          <button 
            className="ml-auto lg:hidden text-slate-400 hover:text-slate-600 p-1"
            onClick={() => setSidebarOpen(false)}
          >
            <FontAwesomeIcon icon={faXmark} className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <Link 
                key={item.name} 
                href={item.href}
                className={`
                  flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-150
                  ${isActive 
                    ? 'bg-blue-50 text-blue-700 shadow-sm border border-blue-100/80' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }
                `}
              >
                <FontAwesomeIcon 
                  icon={item.icon} 
                  className={`w-4 h-4 transition-colors ${isActive ? 'text-blue-600' : 'text-slate-400'}`} 
                />
                {item.name}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-slate-100 shrink-0">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
          >
            <FontAwesomeIcon icon={faRightFromBracket} className="w-4 h-4 text-red-500" />
            Logout Account
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:pl-72 flex flex-col min-w-0 h-full">
        <header className="bg-white border-b border-slate-200 p-4 lg:p-6 flex items-center justify-between sticky top-0 z-30 shrink-0">
          <div className="flex items-center gap-3">
            <button 
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:bg-slate-100 rounded-xl"
              onClick={() => setSidebarOpen(true)}
            >
              <FontAwesomeIcon icon={faBars} className="w-5 h-5" />
            </button>
            <h1 className="text-xl font-bold text-slate-900 hidden sm:block tracking-tight">
              {navItems.find(i => pathname.startsWith(i.href))?.name || 'Dashboard'}
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-xs border border-blue-200">
              SA
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 lg:p-8 bg-slate-50">
          {children}
        </div>
      </main>
    </div>
  )
}
