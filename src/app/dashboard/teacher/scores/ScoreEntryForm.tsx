'use client'

import { useState, useCallback } from 'react'
import { Save, Loader2, Search, RefreshCw, CheckCircle2, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react'

type Subject = { id: string; name: string; code: string }
type Student = { id: string; firstName: string; lastName: string; middleName?: string }

type ScoreEntry = {
  subjectId: string
  firstTest: string
  secondTest: string
  exam: string
}

type ScoreEntryFormProps = {
  classArmId: string
  classArmName: string
  students: Student[]
  subjects: Subject[]
  sessionYear: string
  term: string
}

const AFFECTIVE_LIST = ['Punctuality', 'Attendance', 'Reliability', 'Neatness', 'Politeness']
const PSYCHOMOTOR_LIST = ['Handwriting', 'Sports', 'Verbal Fluency', 'Handling Tools', 'Drawing']

function computeLiveGrade(total: number): { grade: string; color: string } {
  if (total >= 90) return { grade: 'A1', color: 'text-emerald-600 bg-emerald-50' }
  if (total >= 80) return { grade: 'A2', color: 'text-emerald-600 bg-emerald-50' }
  if (total >= 70) return { grade: 'B2', color: 'text-blue-600 bg-blue-50' }
  if (total >= 60) return { grade: 'B3', color: 'text-blue-600 bg-blue-50' }
  if (total >= 50) return { grade: 'C4', color: 'text-amber-600 bg-amber-50' }
  if (total >= 40) return { grade: 'D', color: 'text-orange-600 bg-orange-50' }
  return { grade: 'F9', color: 'text-red-600 bg-red-50' }
}

function RatingSelect({ value, onChange }: { value: number | ''; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className={`w-8 h-8 rounded-lg text-sm font-bold transition-all ${
            value === n
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
              : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
          }`}
        >
          {n}
        </button>
      ))}
    </div>
  )
}

export default function ScoreEntryForm({
  classArmId, classArmName, students, subjects, sessionYear, term
}: ScoreEntryFormProps) {
  const [selectedStudentId, setSelectedStudentId] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [entries, setEntries] = useState<Record<string, ScoreEntry>>({})
  const [affective, setAffective] = useState<Record<string, number>>({})
  const [psychomotor, setPsychomotor] = useState<Record<string, number>>({})
  const [classTeacherRemark, setClassTeacherRemark] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [savedOk, setSavedOk] = useState(false)
  const [showTraits, setShowTraits] = useState(false)
  const [broadsheetLocked, setBroadsheetLocked] = useState(false)

  const filteredStudents = students.filter((s) => {
    const name = `${s.firstName} ${s.lastName} ${s.middleName || ''}`.toLowerCase()
    return name.includes(searchQuery.toLowerCase())
  })
  const selectedStudent = students.find((s) => s.id === selectedStudentId)

  const filledCount = Object.values(entries).filter(
    (e) => e.firstTest !== '' || e.secondTest !== '' || e.exam !== ''
  ).length

  const grandTotal = Object.values(entries).reduce((sum, e) => {
    return sum + (Number(e.firstTest) || 0) + (Number(e.secondTest) || 0) + (Number(e.exam) || 0)
  }, 0)
  const filledForAvg = Object.values(entries).filter(
    (e) => e.firstTest !== '' || e.secondTest !== '' || e.exam !== ''
  ).length
  const average = filledForAvg > 0 ? (grandTotal / filledForAvg).toFixed(1) : '--'

  const initEntries = useCallback(() => {
    const blank: Record<string, ScoreEntry> = {}
    subjects.forEach((s) => {
      blank[s.id] = { subjectId: s.id, firstTest: '', secondTest: '', exam: '' }
    })
    return blank
  }, [subjects])

  const handleStudentSelect = (studentId: string) => {
    setSelectedStudentId(studentId)
    setEntries(initEntries())
    setAffective({})
    setPsychomotor({})
    setClassTeacherRemark('')
    setSavedOk(false)
    setBroadsheetLocked(false)
  }

  const handleLoadExisting = async () => {
    if (!selectedStudentId) return
    setIsLoading(true)
    try {
      const res = await fetch(
        `/api/scores/student?studentId=${selectedStudentId}&term=${encodeURIComponent(term)}&sessionYear=${encodeURIComponent(sessionYear)}`
      )
      if (!res.ok) throw new Error('Failed to fetch')
      const data = await res.json()

      const loaded: Record<string, ScoreEntry> = initEntries()
      data.scores.forEach((s: any) => {
        if (loaded[s.subjectId]) {
          loaded[s.subjectId] = {
            subjectId: s.subjectId,
            firstTest: s.firstTest?.toString() ?? '',
            secondTest: s.secondTest?.toString() ?? '',
            exam: s.exam?.toString() ?? '',
          }
        }
      })
      setEntries(loaded)
      setAffective(data.traits.affective || {})
      setPsychomotor(data.traits.psychomotor || {})
      setClassTeacherRemark(data.traits.classTeacherRemark || '')
    } catch {
      alert('Could not load existing scores. The student may not have any yet.')
    }
    setIsLoading(false)
  }

  const handleScoreChange = (subjectId: string, field: 'firstTest' | 'secondTest' | 'exam', value: string) => {
    setEntries((prev) => ({
      ...prev,
      [subjectId]: { ...prev[subjectId], [field]: value },
    }))
    setSavedOk(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedStudentId) return

    const toSave = Object.values(entries).filter(
      (e) => e.firstTest !== '' || e.secondTest !== '' || e.exam !== ''
    )
    if (toSave.length === 0) {
      alert('Please fill in at least one subject before saving.')
      return
    }

    setIsSubmitting(true)
    setSavedOk(false)
    try {
      const res = await fetch('/api/scores/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: selectedStudentId,
          classArmId,
          term,
          sessionYear,
          entries: toSave,
          affectiveTraits: affective,
          psychomotorTraits: psychomotor,
          classTeacherRemark,
        }),
      })

      const data = await res.json()
      if (res.ok) {
        setSavedOk(true)
      } else {
        if (res.status === 403) setBroadsheetLocked(true)
        alert(data.error || 'Failed to save scores')
      }
    } catch {
      alert('An error occurred. Please try again.')
    }
    setIsSubmitting(false)
  }

  return (
    <div className="grid lg:grid-cols-[280px_1fr] gap-6">
      {/* Student List — always visible */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden flex flex-col h-[600px]">
        <div className="p-3 border-b border-slate-100">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search student..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-100 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
            />
          </div>
        </div>
        <div className="overflow-y-auto flex-1">
          {filteredStudents.length === 0 ? (
            <p className="text-center text-slate-400 text-sm p-6">No students found</p>
          ) : (
            filteredStudents.map((student) => (
              <button
                key={student.id}
                type="button"
                onClick={() => handleStudentSelect(student.id)}
                className={`w-full text-left px-4 py-3 text-sm border-b border-slate-50 transition-all ${
                  selectedStudentId === student.id
                    ? 'bg-indigo-50 border-l-[3px] border-l-indigo-600 text-indigo-900 font-semibold'
                    : 'text-slate-700 hover:bg-slate-50 border-l-[3px] border-l-transparent'
                }`}
              >
                {student.firstName} {student.lastName}
                {student.middleName && (
                  <span className="text-slate-400 font-normal"> {student.middleName}</span>
                )}
              </button>
            ))
          )}
        </div>
        <div className="p-3 border-t border-slate-100 bg-slate-50 text-xs text-slate-500 text-center">
          {students.length} student{students.length !== 1 ? 's' : ''} · {classArmName}
        </div>
      </div>

      {/* Score Entry Panel */}
      <div>
        {!selectedStudentId ? (
          <div className="h-[600px] flex flex-col items-center justify-center text-center bg-white rounded-2xl border border-dashed border-slate-200">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <span className="text-3xl">📝</span>
            </div>
            <h3 className="font-semibold text-slate-700">Select a Student</h3>
            <p className="text-sm text-slate-400 mt-1">Pick a student from the list to begin entering scores.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Student Header */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {selectedStudent?.firstName} {selectedStudent?.lastName}
                  </h3>
                  <p className="text-sm text-slate-500 mt-0.5">{classArmName} · {term} Term · {sessionYear}</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                    filledCount === subjects.length
                      ? 'bg-green-50 text-green-700 border-green-200'
                      : filledCount > 0
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-slate-100 text-slate-500 border-slate-200'
                  }`}>
                    {filledCount}/{subjects.length} subjects filled
                  </span>
                  <button
                    type="button"
                    onClick={handleLoadExisting}
                    disabled={isLoading}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all border border-slate-200 disabled:opacity-50"
                  >
                    {isLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                    Load Saved Scores
                  </button>
                </div>
              </div>

              {broadsheetLocked && (
                <div className="mt-3 flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  This broadsheet is locked. Scores can no longer be modified.
                </div>
              )}
            </div>

            {/* Subjects Table */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 grid grid-cols-[1fr_80px_80px_90px_70px_56px] gap-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                <span>Subject</span>
                <span className="text-center">1st Test<br/><span className="font-normal normal-case text-slate-400">(/20)</span></span>
                <span className="text-center">2nd Test<br/><span className="font-normal normal-case text-slate-400">(/20)</span></span>
                <span className="text-center">Exam<br/><span className="font-normal normal-case text-slate-400">(/60)</span></span>
                <span className="text-center">Total</span>
                <span className="text-center">Grade</span>
              </div>
              <div className="divide-y divide-slate-50">
                {subjects.map((subject) => {
                  const entry = entries[subject.id] || { subjectId: subject.id, firstTest: '', secondTest: '', exam: '' }
                  const t1 = Number(entry.firstTest) || 0
                  const t2 = Number(entry.secondTest) || 0
                  const ex = Number(entry.exam) || 0
                  const total = t1 + t2 + ex
                  const hasSomeScore = entry.firstTest !== '' || entry.secondTest !== '' || entry.exam !== ''
                  const { grade, color } = computeLiveGrade(total)

                  return (
                    <div
                      key={subject.id}
                      className="px-5 py-3 grid grid-cols-[1fr_80px_80px_90px_70px_56px] gap-3 items-center hover:bg-slate-50/50 transition-colors"
                    >
                      <div>
                        <p className="text-sm font-medium text-slate-800">{subject.name}</p>
                        <p className="text-xs text-slate-400 font-mono">{subject.code}</p>
                      </div>
                      <input
                        type="number" min="0" max="20" step="0.5"
                        value={entry.firstTest}
                        onChange={(e) => handleScoreChange(subject.id, 'firstTest', e.target.value)}
                        placeholder="-"
                        className="w-full border border-slate-200 rounded-lg px-2 py-2 text-center text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all bg-slate-50 focus:bg-white"
                      />
                      <input
                        type="number" min="0" max="20" step="0.5"
                        value={entry.secondTest}
                        onChange={(e) => handleScoreChange(subject.id, 'secondTest', e.target.value)}
                        placeholder="-"
                        className="w-full border border-slate-200 rounded-lg px-2 py-2 text-center text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all bg-slate-50 focus:bg-white"
                      />
                      <input
                        type="number" min="0" max="60" step="0.5"
                        value={entry.exam}
                        onChange={(e) => handleScoreChange(subject.id, 'exam', e.target.value)}
                        placeholder="-"
                        className="w-full border border-slate-200 rounded-lg px-2 py-2 text-center text-sm font-mono outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition-all bg-slate-50 focus:bg-white"
                      />
                      <div className="text-center">
                        <span className={`text-sm font-bold font-mono ${hasSomeScore ? 'text-slate-900' : 'text-slate-300'}`}>
                          {hasSomeScore ? total : '-'}
                        </span>
                      </div>
                      <div className="text-center">
                        {hasSomeScore ? (
                          <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-bold ${color}`}>
                            {grade}
                          </span>
                        ) : (
                          <span className="text-slate-300 text-sm">-</span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Summary Footer */}
              <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-6">
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Grand Total</p>
                    <p className="text-2xl font-black text-slate-900 font-mono">{grandTotal}</p>
                  </div>
                  <div className="w-px h-10 bg-slate-200" />
                  <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider font-medium">Average</p>
                    <p className="text-2xl font-black text-indigo-700 font-mono">{average}</p>
                  </div>
                </div>
                <div className="text-sm text-slate-400">
                  Based on {filledForAvg} subject{filledForAvg !== 1 ? 's' : ''} filled
                </div>
              </div>
            </div>

            {/* Traits Section */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
              <button
                type="button"
                onClick={() => setShowTraits(!showTraits)}
                className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-colors"
              >
                <div>
                  <h4 className="font-semibold text-slate-800">Affective & Psychomotor Traits</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Rate behaviour, skills & add teacher remark</p>
                </div>
                {showTraits ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
              </button>

              {showTraits && (
                <div className="px-5 pb-5 pt-1 border-t border-slate-100 space-y-6">
                  <div className="grid md:grid-cols-2 gap-8 mt-4">
                    <div>
                      <h5 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
                        Affective Domain <span className="normal-case font-normal">(1-5)</span>
                      </h5>
                      <div className="space-y-4">
                        {AFFECTIVE_LIST.map((trait) => (
                          <div key={trait} className="flex items-center justify-between gap-4">
                            <span className="text-sm text-slate-700 min-w-[120px]">{trait}</span>
                            <RatingSelect
                              value={affective[trait] ?? ''}
                              onChange={(v) => setAffective({ ...affective, [trait]: v })}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-4">
                        Psychomotor Domain <span className="normal-case font-normal">(1-5)</span>
                      </h5>
                      <div className="space-y-4">
                        {PSYCHOMOTOR_LIST.map((trait) => (
                          <div key={trait} className="flex items-center justify-between gap-4">
                            <span className="text-sm text-slate-700 min-w-[120px]">{trait}</span>
                            <RatingSelect
                              value={psychomotor[trait] ?? ''}
                              onChange={(v) => setPsychomotor({ ...psychomotor, [trait]: v })}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">
                      Class Teacher&apos;s Remark
                    </label>
                    <textarea
                      value={classTeacherRemark}
                      onChange={(e) => setClassTeacherRemark(e.target.value)}
                      placeholder="E.g. A diligent and promising student..."
                      rows={3}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent resize-none transition-all"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Save Button */}
            <button
              type="submit"
              disabled={isSubmitting || broadsheetLocked}
              className={`w-full py-4 rounded-2xl font-semibold text-base flex items-center justify-center gap-2.5 transition-all shadow-lg disabled:opacity-60 disabled:cursor-not-allowed ${
                savedOk
                  ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/30 text-white'
                  : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-500/30 text-white'
              }`}
            >
              {isSubmitting ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Saving...</>
              ) : savedOk ? (
                <><CheckCircle2 className="w-5 h-5" /> Saved! Save Again</>
              ) : (
                <><Save className="w-5 h-5" /> Save All Results</>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
