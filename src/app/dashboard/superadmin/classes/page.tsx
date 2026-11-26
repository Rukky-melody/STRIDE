'use client'

import { useState, useEffect } from 'react'
import { GraduationCap, Plus, Loader2, Save, CheckCircle2 } from 'lucide-react'

export default function ClassesManagementPage() {
  const [classes, setClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  
  const [formData, setFormData] = useState({
    name: '',
    level: ''
  })

  const levels = [
    'Basic 1', 'Basic 2', 'Basic 3', 'Basic 4', 'Basic 5', 'Basic 6',
    'JSS 1', 'JSS 2', 'JSS 3',
    'SSS 1', 'SSS 2', 'SSS 3',
    'SS 1', 'SS 2', 'SS 3'
  ]

  useEffect(() => {
    fetchClasses()
  }, [])

  const fetchClasses = async () => {
    try {
      const res = await fetch('/api/superadmin/classes')
      const data = await res.json()
      setClasses(Array.isArray(data.classes) ? data.classes : [])
    } catch (err) {
      console.error('Failed to load classes:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSuccessMsg('')

    try {
      const res = await fetch('/api/superadmin/classes/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (res.ok) {
        const className = formData.name
        setFormData({ name: '', level: '' })
        fetchClasses()
        setSuccessMsg(`Class "${className}" created successfully!`)
      } else {
        const data = await res.json()
        alert(data.error || 'Failed to create class')
      }
    } catch (err) {
      console.error(err)
      alert('An unexpected error occurred.')
    }
    setIsSubmitting(false)
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-12 bg-slate-200/70 rounded-xl w-64" />
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="h-80 bg-slate-200/60 rounded-2xl" />
          <div className="lg:col-span-2 h-80 bg-slate-200/60 rounded-2xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            Class Management
            <span className="text-xs font-semibold px-3 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-100">
              {classes.length} Classes
            </span>
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Create new class arms and view existing classes in the school.
          </p>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50 text-emerald-800 text-sm rounded-2xl border border-emerald-200 flex items-center gap-2.5 shadow-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span className="font-medium">{successMsg}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* Create Form Card */}
        <div className="lg:col-span-1">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-slate-100">
              <div className="w-9 h-9 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center font-bold">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">Add New Class</h3>
                <p className="text-xs text-slate-400">Create a new class arm</p>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Class Name</label>
                <input 
                  type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full text-sm border-slate-200 rounded-xl px-3.5 py-2.5 border bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all" 
                  placeholder="e.g. Basic 1 Diamond"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Class Level</label>
                <select 
                  required
                  value={formData.level} onChange={e => setFormData({...formData, level: e.target.value})}
                  className="w-full text-sm border-slate-200 rounded-xl px-3.5 py-2.5 border bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all cursor-pointer font-medium text-slate-700"
                >
                  <option value="">-- Select Level --</option>
                  {levels.map(lvl => (
                    <option key={lvl} value={lvl}>{lvl}</option>
                  ))}
                </select>
              </div>

              <div className="pt-2">
                <button 
                  type="submit" disabled={isSubmitting}
                  className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-semibold py-3 rounded-xl transition-all duration-150 shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Create Class
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Classes Table */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4">Class Name</th>
                    <th className="px-6 py-4">Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {classes.length === 0 ? (
                    <tr>
                      <td colSpan={2} className="px-6 py-12 text-center text-slate-400">
                        No classes created yet.
                      </td>
                    </tr>
                  ) : (
                    classes.map((cls) => (
                      <tr key={cls.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900 flex items-center gap-2">
                            <GraduationCap className="w-4 h-4 text-blue-500" />
                            {cls.name}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full font-semibold text-xs border border-slate-200 inline-flex items-center">
                            {cls.level}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
