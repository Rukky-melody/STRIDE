'use client'

import { useState, useEffect } from 'react'
import { UserCheck, Plus, Loader2, Save, Mail, Phone, GraduationCap, CheckCircle2 } from 'lucide-react'

export default function StaffManagementPage() {
  const [teachers, setTeachers] = useState<any[]>([])
  const [classes, setClasses] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    classArmId: ''
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [staffRes, classesRes] = await Promise.all([
        fetch('/api/superadmin/staff'),
        fetch('/api/superadmin/classes')
      ])
      const staffData = await staffRes.json()
      const classesData = await classesRes.json()

      setTeachers(Array.isArray(staffData) ? staffData : [])
      setClasses(Array.isArray(classesData.classes) ? classesData.classes : Array.isArray(classesData) ? classesData : [])
    } catch (err) {
      console.error('Failed to load staff/classes:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSuccessMsg('')

    try {
      const res = await fetch('/api/superadmin/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (res.ok) {
        const teacherName = formData.name
        setFormData({ name: '', email: '', phone: '', classArmId: '' })
        fetchData()
        setSuccessMsg(`Teacher "${teacherName}" provisioned successfully! Credentials sent via email.`)
      } else {
        const data = await res.json()
        alert(data.error || 'Failed to create teacher')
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
            Staff Management
            <span className="text-xs font-semibold px-3 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-100">
              {teachers.length} Form Teachers
            </span>
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Provision new teacher accounts and assign form teachers to class arms.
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
                <h3 className="font-bold text-slate-900 text-base">Provision New Teacher</h3>
                <p className="text-xs text-slate-400">Generates login & sends email</p>
              </div>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Full Name</label>
                <input 
                  type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full text-sm border-slate-200 rounded-xl px-3.5 py-2.5 border bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all" 
                  placeholder="e.g. Mrs. Sarah Johnson"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Email Address</label>
                <input 
                  type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                  className="w-full text-sm border-slate-200 rounded-xl px-3.5 py-2.5 border bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all" 
                  placeholder="teacher@christarcrowns.edu.ng"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Phone Number (Optional)</label>
                <input 
                  type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})}
                  className="w-full text-sm border-slate-200 rounded-xl px-3.5 py-2.5 border bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all" 
                  placeholder="080..."
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1.5 block">Assign Class Arm</label>
                <select 
                  value={formData.classArmId} onChange={e => setFormData({...formData, classArmId: e.target.value})}
                  className="w-full text-sm border-slate-200 rounded-xl px-3.5 py-2.5 border bg-slate-50 outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all cursor-pointer font-medium text-slate-700"
                >
                  <option value="">-- No Class (Subject Teacher) --</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="pt-2">
                <button 
                  type="submit" disabled={isSubmitting}
                  className="w-full bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-semibold py-3 rounded-xl transition-all duration-150 shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Provision Teacher
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Staff Table */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4">Teacher</th>
                    <th className="px-6 py-4">Assigned Class Arm</th>
                    <th className="px-6 py-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {teachers.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="px-6 py-12 text-center text-slate-400">
                        No teachers provisioned yet.
                      </td>
                    </tr>
                  ) : (
                    teachers.map((teacher) => (
                      <tr key={teacher.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-6 py-4">
                          <div className="font-bold text-slate-900">{teacher.name}</div>
                          <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                            <Mail className="w-3 h-3 text-slate-400" />
                            {teacher.email}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {teacher.classArm ? (
                            <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full font-semibold text-xs border border-blue-100 inline-flex items-center gap-1.5">
                              <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                              {teacher.classArm.name}
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs italic">Subject Teacher (Unassigned)</span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          {teacher.isActive ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-700 text-xs font-bold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                              <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-slate-500 text-xs font-semibold bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                              <span className="w-2 h-2 rounded-full bg-slate-400"></span> Inactive
                            </span>
                          )}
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
