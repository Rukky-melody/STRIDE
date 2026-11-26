'use client'

import { useState } from 'react'
import { Users, Search, GraduationCap, Filter, Eye } from 'lucide-react'

type StudentItem = {
  id: string
  firstName: string
  lastName: string
  middleName: string
  gender: string
  admissionNumber: string
  classArmName: string
  classArmId: string
}

type ClassOption = {
  id: string
  name: string
}

export default function StudentsClientDirectory({
  students,
  classArms
}: {
  students: StudentItem[]
  classArms: ClassOption[]
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedClassId, setSelectedClassId] = useState('')

  const filteredStudents = students.filter(s => {
    const fullName = `${s.firstName} ${s.middleName} ${s.lastName} ${s.admissionNumber}`.toLowerCase()
    const matchesSearch = fullName.includes(searchQuery.toLowerCase())
    const matchesClass = !selectedClassId || s.classArmId === selectedClassId
    return matchesSearch && matchesClass
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2.5">
            Active Students Directory
            <span className="text-xs font-semibold px-3 py-1 bg-blue-50 text-blue-700 rounded-full border border-blue-100">
              {filteredStudents.length} Students
            </span>
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Comprehensive roster of all officially enrolled and active students across class arms.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search name or admission no..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none w-full sm:w-64 text-sm transition-all shadow-sm"
            />
          </div>

          <div className="relative">
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm transition-all shadow-sm text-slate-700 font-medium cursor-pointer"
            >
              <option value="">All Class Arms</option>
              {classArms.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-4">Student Name</th>
                <th className="px-6 py-4">Admission No.</th>
                <th className="px-6 py-4">Class Arm</th>
                <th className="px-6 py-4">Gender</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-16 text-center text-slate-400">
                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400">
                      <Users className="w-6 h-6" />
                    </div>
                    <p className="font-semibold text-slate-800">No matching students found</p>
                    <p className="text-xs text-slate-400 mt-1">Try adjusting your search filter or selecting another class arm.</p>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                        {student.firstName[0]}{student.lastName[0]}
                      </div>
                      <span>
                        {student.firstName} {student.middleName ? `${student.middleName} ` : ''}{student.lastName}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200/80 rounded-lg">
                        {student.admissionNumber}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full font-semibold text-xs border border-blue-100 inline-flex items-center gap-1.5">
                        <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                        {student.classArmName}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 capitalize font-medium">
                      {student.gender.toLowerCase()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
