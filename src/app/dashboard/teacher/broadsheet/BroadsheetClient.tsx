'use client'

import { useState } from 'react'
import { 
  FileText, Lock, Unlock, CheckCircle2, 
  BookOpen, Eye, X, Loader2, FileCheck 
} from 'lucide-react'

type ScoreData = {
  id: string
  subjectId: string
  subject: { name: string; code: string }
  firstTest: number | null
  secondTest: number | null
  exam: number | null
  total: number | null
  grade: string | null
  remark: string | null
}

type StudentData = {
  id: string
  firstName: string
  lastName: string
  middleName?: string
  admissionNumber?: string
  scores: ScoreData[]
  grandTotal: number
  average: string
  position: string
}

type SubjectInfo = {
  id: string
  name: string
  code: string
}

type BroadsheetViewProps = {
  classArmId: string
  classArmName: string
  formTeacherName: string
  term: string
  sessionYear: string
  broadsheetStatus: 'DRAFT' | 'LOCKED' | 'RELEASED'
  subjects: SubjectInfo[]
  students: StudentData[]
}

function statusBadgeClass(status: string) {
  if (status === 'RELEASED') return 'bg-green-50 text-green-700 border-green-200'
  if (status === 'LOCKED') return 'bg-amber-50 text-amber-700 border-amber-200'
  return 'bg-slate-100 text-slate-600 border-slate-200'
}

function gradeBadgeClass(grade: string | null) {
  if (!grade) return 'bg-slate-50 text-slate-400 border-slate-200'
  if (grade.startsWith('A')) return 'bg-emerald-50 text-emerald-700 border-emerald-200'
  if (grade.startsWith('B')) return 'bg-blue-50 text-blue-700 border-blue-200'
  if (grade.startsWith('C')) return 'bg-amber-50 text-amber-700 border-amber-200'
  if (grade.startsWith('D')) return 'bg-orange-50 text-orange-700 border-orange-200'
  return 'bg-red-50 text-red-700 border-red-200'
}

function gradeCellStyle(grade: string | null) {
  if (!grade) return 'text-slate-300'
  if (grade.startsWith('A')) return 'text-emerald-700 font-bold'
  if (grade.startsWith('B')) return 'text-blue-700 font-bold'
  if (grade.startsWith('C')) return 'text-amber-700 font-semibold'
  if (grade.startsWith('D')) return 'text-orange-700 font-semibold'
  return 'text-red-600 font-bold'
}

// ─── Report Card Modal ────────────────────────────────────────────────────────

function StudentReportModal({
  student, classArmName, formTeacherName, term, sessionYear, classSize, onClose
}: {
  student: StudentData
  classArmName: string
  formTeacherName: string
  term: string
  sessionYear: string
  classSize: number
  onClose: () => void
}) {
  const grandTotal = student.scores.reduce((s, r) => s + (r.total || 0), 0)
  const average = student.scores.length > 0
    ? (grandTotal / student.scores.length).toFixed(1)
    : '0.0'

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 backdrop-blur-sm overflow-y-auto p-4 py-8">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="bg-gradient-to-br from-indigo-700 to-indigo-900 text-white rounded-t-2xl px-8 py-8 text-center">
          <p className="text-indigo-200 text-xs uppercase tracking-widest font-semibold mb-1">Christar Crowns School</p>
          <h2 className="text-2xl font-black mb-0.5">Student Result Card</h2>
          <p className="text-indigo-200 text-sm">{term} Term · {sessionYear} Academic Session</p>
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="bg-white/10 rounded-xl px-4 py-3">
              <p className="text-indigo-200 text-xs mb-1">Grand Total</p>
              <p className="text-2xl font-black font-mono">{grandTotal}</p>
              <p className="text-indigo-200 text-xs">{student.scores.length} subjects</p>
            </div>
            <div className="bg-white/10 rounded-xl px-4 py-3">
              <p className="text-indigo-200 text-xs mb-1">Average</p>
              <p className="text-2xl font-black font-mono">{average}%</p>
              <p className="text-indigo-200 text-xs">per subject</p>
            </div>
            <div className="bg-white/10 rounded-xl px-4 py-3">
              <p className="text-indigo-200 text-xs mb-1">Position</p>
              <p className="text-2xl font-black">{student.position || '-'}</p>
              <p className="text-indigo-200 text-xs">out of {classSize}</p>
            </div>
          </div>
        </div>

        {/* Student Info */}
        <div className="px-8 py-5 border-b border-slate-100 bg-slate-50 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Student</p>
            <p className="font-semibold text-slate-900 mt-0.5">
              {student.firstName} {student.middleName ? `${student.middleName} ` : ''}{student.lastName}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Admission No.</p>
            <p className="font-mono text-slate-900 mt-0.5">{student.admissionNumber || '-'}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Class</p>
            <p className="font-semibold text-slate-900 mt-0.5">{classArmName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-400 uppercase font-semibold tracking-wider">Form Teacher</p>
            <p className="font-semibold text-slate-900 mt-0.5">{formTeacherName || '-'}</p>
          </div>
        </div>

        <div className="px-8 py-6 space-y-6">
          {/* Scores table */}
          <div>
            <h3 className="flex items-center gap-2 font-bold text-slate-900 mb-3">
              <BookOpen className="w-4 h-4 text-indigo-600" />
              Academic Performance
            </h3>
            <div className="border border-slate-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold text-slate-600">Subject</th>
                    <th className="text-center px-3 py-3 font-semibold text-slate-600">1st</th>
                    <th className="text-center px-3 py-3 font-semibold text-slate-600">2nd</th>
                    <th className="text-center px-3 py-3 font-semibold text-slate-600">Exam</th>
                    <th className="text-center px-3 py-3 font-semibold text-slate-600">Total</th>
                    <th className="text-center px-3 py-3 font-semibold text-slate-600">Grade</th>
                    <th className="text-left px-4 py-3 font-semibold text-slate-600">Remark</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {student.scores.map((score) => (
                    <tr key={score.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">{score.subject.name}</p>
                        <p className="text-xs text-slate-400 font-mono">{score.subject.code}</p>
                      </td>
                      <td className="text-center px-3 py-3 font-mono text-slate-700">{score.firstTest ?? '-'}</td>
                      <td className="text-center px-3 py-3 font-mono text-slate-700">{score.secondTest ?? '-'}</td>
                      <td className="text-center px-3 py-3 font-mono text-slate-700">{score.exam ?? '-'}</td>
                      <td className="text-center px-3 py-3 font-mono font-bold text-slate-900">{score.total ?? '-'}</td>
                      <td className="text-center px-3 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-bold border ${gradeBadgeClass(score.grade)}`}>
                          {score.grade || '-'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600 text-xs">{score.remark || '-'}</td>
                    </tr>
                  ))}
                  <tr className="bg-indigo-50 border-t-2 border-indigo-100">
                    <td colSpan={4} className="px-4 py-3 font-bold text-slate-900">Grand Total</td>
                    <td className="text-center px-3 py-3 font-black text-indigo-700 font-mono text-base">{grandTotal}</td>
                    <td colSpan={2} className="px-3 py-3 text-xs text-slate-500">Avg: {average}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="px-8 py-4 bg-slate-50 border-t border-slate-200 rounded-b-2xl text-xs text-slate-400 text-center">
          Teacher preview: results are only visible to students after official release.
        </div>
      </div>
    </div>
  )
}

// ─── Main Broadsheet View ─────────────────────────────────────────────────────

export function BroadsheetView({
  classArmId, classArmName, formTeacherName,
  term, sessionYear, broadsheetStatus, subjects, students
}: BroadsheetViewProps) {
  const [status, setStatus] = useState(broadsheetStatus)
  const [processing, setProcessing] = useState<string | null>(null)
  const [selectedStudent, setSelectedStudent] = useState<StudentData | null>(null)

  const handleAction = async (action: 'LOCK' | 'RELEASE' | 'UNLOCK') => {
    if (!confirm(`Are you sure you want to ${action} this broadsheet?`)) return
    setProcessing(action)
    try {
      const res = await fetch('/api/scores/broadsheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classArmId, term, sessionYear,
          action: action === 'UNLOCK' ? 'COMPILE' : action
        })
      })
      const data = await res.json()
      if (res.ok) {
        if (action === 'LOCK') setStatus('LOCKED')
        else if (action === 'RELEASE') setStatus('RELEASED')
        else setStatus('DRAFT')
      } else {
        alert(data.error || 'Action failed')
      }
    } catch {
      alert('An error occurred')
    }
    setProcessing(null)
  }

  const isDraft = status === 'DRAFT'
  const isLocked = status === 'LOCKED'
  const isReleased = status === 'RELEASED'

  return (
    <>
      {selectedStudent && (
        <StudentReportModal
          student={selectedStudent}
          classArmName={classArmName}
          formTeacherName={formTeacherName}
          term={term}
          sessionYear={sessionYear}
          classSize={students.length}
          onClose={() => setSelectedStudent(null)}
        />
      )}

      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Broadsheet ({classArmName})
            </h2>
            <p className="text-slate-500 mt-0.5">{term} Term · {sessionYear} · {students.length} students</p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`px-3 py-1.5 text-xs font-semibold rounded-full border ${statusBadgeClass(status)}`}>
              {status}
            </span>
            {isDraft && (
              <button
                onClick={() => handleAction('LOCK')}
                disabled={!!processing}
                className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 rounded-xl transition-all disabled:opacity-50"
              >
                {processing === 'LOCK' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Lock className="w-4 h-4" />}
                Lock Broadsheet
              </button>
            )}
            {isLocked && (
              <>
                <button
                  onClick={() => handleAction('UNLOCK')}
                  disabled={!!processing}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 rounded-xl transition-all disabled:opacity-50"
                >
                  {processing === 'UNLOCK' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Unlock className="w-4 h-4" />}
                  Unlock
                </button>
                <button
                  onClick={() => handleAction('RELEASE')}
                  disabled={!!processing}
                  className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-green-600 text-white hover:bg-green-700 rounded-xl transition-all shadow-sm shadow-green-500/30 disabled:opacity-50"
                >
                  {processing === 'RELEASE' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileCheck className="w-4 h-4" />}
                  Release to Students
                </button>
              </>
            )}
            {isReleased && (
              <span className="text-sm text-slate-500 italic">Results are live ✓</span>
            )}
          </div>
        </div>

        <p className="text-xs text-slate-400 flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5" />
          Click any student&apos;s name to preview their full report card
        </p>

        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-x-auto">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-3 py-3 font-semibold text-slate-500 text-center w-10">#</th>
                <th className="px-4 py-3 font-semibold text-slate-700 sticky left-0 bg-slate-50 z-10 border-r border-slate-200 min-w-[180px]">
                  Student Name
                </th>
                {subjects.map(sub => (
                  <th key={sub.id} className="px-3 py-3 text-center font-semibold text-slate-600">
                    <span className="font-mono text-xs">{sub.code}</span>
                  </th>
                ))}
                <th className="px-3 py-3 text-center font-semibold text-slate-800 bg-indigo-50 border-l border-indigo-100">Total</th>
                <th className="px-3 py-3 text-center font-semibold text-slate-800 bg-indigo-50">Avg</th>
                <th className="px-3 py-3 text-center font-semibold text-slate-800 bg-indigo-50">Pos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={subjects.length + 4} className="px-4 py-12 text-center text-slate-400">
                    No students or scores found for this term.
                  </td>
                </tr>
              ) : (
                students.map((student, idx) => (
                  <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-3 py-3 text-center text-slate-400 text-xs font-mono">{idx + 1}</td>
                    <td className="px-4 py-3 bg-white sticky left-0 z-10 border-r border-slate-100">
                      <button
                        onClick={() => setSelectedStudent(student)}
                        className="text-left font-semibold text-indigo-700 hover:text-indigo-900 hover:underline underline-offset-2 transition-colors"
                      >
                        {student.firstName} {student.lastName}
                      </button>
                    </td>
                    {subjects.map(sub => {
                      const score = student.scores.find(s => s.subjectId === sub.id)
                      return (
                        <td key={sub.id} className="px-3 py-3 text-center">
                          {score
                            ? <span className={`font-mono text-sm ${gradeCellStyle(score.grade)}`}>{score.total ?? '-'}</span>
                            : <span className="text-slate-200">-</span>
                          }
                        </td>
                      )
                    })}
                    <td className="px-3 py-3 text-center bg-indigo-50 border-l border-indigo-100">
                      <span className="font-black text-indigo-800 font-mono">{student.grandTotal}</span>
                    </td>
                    <td className="px-3 py-3 text-center bg-indigo-50">
                      <span className="font-bold text-slate-700 font-mono">{student.average}</span>
                    </td>
                    <td className="px-3 py-3 text-center bg-indigo-50">
                      <span className="font-bold text-slate-900">{student.position}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Subject key */}
        {subjects.length > 0 && (
          <div className="bg-white border border-slate-200 rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Subject Key</p>
            <div className="flex flex-wrap gap-3">
              {subjects.map(sub => (
                <span key={sub.id} className="inline-flex items-center gap-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
                  <span className="font-mono font-bold text-slate-700">{sub.code}</span>
                  <span className="text-slate-400">:</span>
                  <span className="text-slate-600">{sub.name}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
