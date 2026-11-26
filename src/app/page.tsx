import Link from 'next/link'
import { ArrowRight, GraduationCap, FileCheck, ClipboardList, LogIn } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <GraduationCap className="text-white w-5 h-5" />
              </div>
              <span className="font-bold text-lg text-slate-900 tracking-tight">Christar Crowns</span>
            </div>
            <div>
              <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-blue-600 flex items-center gap-1.5">
                <LogIn className="w-4 h-4" /> Staff Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1">
        <div className="text-white py-20 lg:py-40 relative overflow-hidden flex items-center min-h-[500px]">
          {/* Hero Background Image with Gradient */}
          <div 
            className="absolute inset-0 z-0 bg-cover bg-center"
            style={{ backgroundImage: "url('/images/hero.jpg')" }}
          >
            {/* Dark gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-slate-900/80 via-slate-900/50 to-transparent"></div>
            <div className="absolute inset-0 bg-black/20"></div>
          </div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center w-full">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6">
              Welcome to Christar Crowns
            </h1>
            <p className="text-lg md:text-xl text-blue-200 max-w-2xl mx-auto mb-10 font-medium">
              Godliness, Discipline, and Excellence. Access the academic portal to enroll new students, check admission status, and view terminal results.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                href="/enroll" 
                className="w-full sm:w-auto px-8 py-4 bg-white text-blue-900 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg"
              >
                Enroll New Student
              </Link>
              <Link 
                href="/results" 
                className="w-full sm:w-auto px-8 py-4 bg-blue-800 text-white rounded-xl font-bold hover:bg-blue-700 border border-blue-700 transition-colors"
              >
                Check Results
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid md:grid-cols-3 gap-8">
            
            <Link href="/enroll" className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <GraduationCap className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">New Enrollment</h3>
              <p className="text-slate-500 mb-4">Apply for admission into Primary and JSS classes for the upcoming academic session.</p>
              <span className="text-blue-600 font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                Apply Now <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <Link href="/status" className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
              <div className="w-12 h-12 bg-amber-50 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <ClipboardList className="w-6 h-6 text-amber-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Check Admission Status</h3>
              <p className="text-slate-500 mb-4">Track the progress of your submitted application using your unique tracking code.</p>
              <span className="text-amber-600 font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                Track Status <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <Link href="/results" className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
              <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <FileCheck className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Result Checker</h3>
              <p className="text-slate-500 mb-4">Securely access and print terminal academic reports and broadsheets.</p>
              <span className="text-green-600 font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                View Results <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-12 text-center">
        <p className="text-slate-500 font-medium">
          &copy; {new Date().getFullYear()} Christar Crowns School. All rights reserved.
        </p>
      </footer>
    </div>
  )
}
