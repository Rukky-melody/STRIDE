'use client'

import { useState } from 'react'
import { Loader2, Search, FileText, Download } from 'lucide-react'

export default function ResultCheckerPage() {
  const [admissionNumber, setAdmissionNumber] = useState('')
  const [term, setTerm] = useState('1st')
  const [session, setSession] = useState('2025/2026')
  
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)
    
    try {
      const res = await fetch(`/api/results/check?admissionNumber=${admissionNumber}&term=${term}&sessionYear=${session}`)
      const data = await res.json()
      
      if (res.ok) {
        setResult(data)
      } else {
        setError(data.error || 'Could not fetch result')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-slate-50">
      
      {/* Search Header (Hidden on Print) */}
      <div className="bg-blue-900 text-white py-12 px-4 no-print relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="max-w-3xl mx-auto relative z-10 text-center">
          <FileText className="w-12 h-12 mx-auto mb-4 text-blue-300" />
          <h1 className="text-3xl font-bold mb-2 tracking-tight">Student Result Portal</h1>
          <p className="text-blue-200 mb-8">Access terminal academic reports securely.</p>
          
          <form onSubmit={handleCheck} className="bg-white/10 backdrop-blur-md p-4 rounded-2xl flex flex-col md:flex-row gap-3 border border-white/20 shadow-xl">
            <input 
              type="text" required placeholder="Admission No. e.g. CCS/2025/JSS1/001"
              value={admissionNumber} onChange={e => setAdmissionNumber(e.target.value.toUpperCase())}
              className="flex-1 bg-white text-slate-900 rounded-xl px-4 py-3 outline-none font-mono"
            />
            <select 
              value={term} onChange={e => setTerm(e.target.value)}
              className="bg-white text-slate-900 rounded-xl px-4 py-3 outline-none"
            >
              <option value="1st">1st Term</option>
              <option value="2nd">2nd Term</option>
              <option value="3rd">3rd Term</option>
            </select>
            <select 
              value={session} onChange={e => setSession(e.target.value)}
              className="bg-white text-slate-900 rounded-xl px-4 py-3 outline-none"
            >
              <option value="2025/2026">2025/2026</option>
            </select>
            <button 
              type="submit" disabled={loading}
              className="bg-blue-500 hover:bg-blue-400 text-white px-6 py-3 rounded-xl font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />}
              Fetch Result
            </button>
          </form>
          
          {error && <p className="mt-4 text-red-200 bg-red-900/50 p-2 rounded inline-block text-sm">{error}</p>}
        </div>
      </div>

      {/* Printable Result Sheet */}
      {result && (
        <div className="max-w-[1000px] mx-auto py-12 px-4 print:p-0 print:py-0">
          
          <div className="text-right mb-4 no-print">
            <button 
              onClick={() => window.print()}
              className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 inline-flex transition-colors"
            >
              <Download className="w-4 h-4" /> Download / Print PDF
            </button>
          </div>

          <div className="bg-white border-2 border-slate-300 p-8 print:border-none print:p-0 shadow-2xl print:shadow-none min-h-[1050px] relative">
            
            {/* School Header */}
            <div className="text-center border-b-4 border-slate-900 pb-6 mb-6">
              <h1 className="text-4xl font-black text-blue-900 uppercase tracking-widest font-serif">Christar Crowns School</h1>
              <p className="font-semibold mt-1">Motto: Godliness Discipline and Excellence</p>
              <p className="text-sm mt-1">Behind Udu Market, Beside Church of God, Udu Road, Udu L.G.A., Delta State.</p>
              <h2 className="text-2xl font-bold mt-4 uppercase underline decoration-2 underline-offset-4">Terminal Report Sheet</h2>
            </div>

            {/* Student Bio-Data Grid */}
            <div className="grid grid-cols-3 gap-6 mb-8 text-sm font-medium border-b-2 border-slate-200 pb-6">
              <div className="col-span-2 grid grid-cols-2 gap-y-3">
                <div className="flex"><span className="w-32 text-slate-500">Name:</span> <span className="uppercase font-bold border-b border-slate-300 flex-1">{result.student.name}</span></div>
                <div className="flex"><span className="w-32 text-slate-500">Admission No:</span> <span className="font-bold border-b border-slate-300 flex-1">{result.student.admissionNumber}</span></div>
                <div className="flex"><span className="w-32 text-slate-500">Class:</span> <span className="uppercase font-bold border-b border-slate-300 flex-1">{result.student.classArm}</span></div>
                <div className="flex"><span className="w-32 text-slate-500">Gender:</span> <span className="uppercase font-bold border-b border-slate-300 flex-1">{result.student.gender}</span></div>
                <div className="flex"><span className="w-32 text-slate-500">Term:</span> <span className="uppercase font-bold border-b border-slate-300 flex-1">{result.term}</span></div>
                <div className="flex"><span className="w-32 text-slate-500">Session:</span> <span className="uppercase font-bold border-b border-slate-300 flex-1">{result.sessionYear}</span></div>
              </div>
              <div className="flex items-center justify-end">
                {/* Passport photo box placeholder */}
                <div className="w-28 h-32 border-2 border-slate-300 flex items-center justify-center text-slate-300 bg-slate-50">
                  Photo
                </div>
              </div>
            </div>

            {/* Scores Table */}
            <table className="w-full text-sm border-collapse mb-8 border-2 border-slate-900">
              <thead>
                <tr className="bg-slate-100 text-slate-900 font-bold uppercase text-xs">
                  <th className="border border-slate-900 p-2 text-left">Subjects</th>
                  <th className="border border-slate-900 p-2 w-16 text-center">1st Test</th>
                  <th className="border border-slate-900 p-2 w-16 text-center">2nd Test</th>
                  <th className="border border-slate-900 p-2 w-16 text-center">Exam</th>
                  <th className="border border-slate-900 p-2 w-16 text-center">Total</th>
                  <th className="border border-slate-900 p-2 w-16 text-center">Avg</th>
                  <th className="border border-slate-900 p-2 w-16 text-center">Grade</th>
                  <th className="border border-slate-900 p-2 text-left w-24">Remark</th>
                </tr>
              </thead>
              <tbody>
                {result.scores.map((score: any) => (
                  <tr key={score.id} className="text-sm">
                    <td className="border border-slate-400 p-2 font-medium uppercase">{score.subject.name}</td>
                    <td className="border border-slate-400 p-2 text-center">{score.firstTest}</td>
                    <td className="border border-slate-400 p-2 text-center">{score.secondTest}</td>
                    <td className="border border-slate-400 p-2 text-center">{score.exam}</td>
                    <td className="border border-slate-400 p-2 text-center font-bold">{score.total}</td>
                    <td className="border border-slate-400 p-2 text-center text-slate-500">-</td>
                    <td className="border border-slate-400 p-2 text-center font-bold">{score.grade}</td>
                    <td className="border border-slate-400 p-2 uppercase text-xs">{score.remark}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Summary & Traits Grid */}
            <div className="grid grid-cols-3 gap-8">
              <div className="col-span-1">
                <table className="w-full text-xs border-collapse border border-slate-900 mb-6">
                  <thead>
                    <tr className="bg-slate-100"><th colSpan={2} className="border border-slate-900 p-1.5 uppercase">Affective Traits (1-5)</th></tr>
                  </thead>
                  <tbody>
                    {result.scores[0] && Object.entries(result.scores[0].affectiveTraits || {}).map(([trait, val]) => (
                      <tr key={trait}>
                        <td className="border border-slate-400 p-1.5">{trait}</td>
                        <td className="border border-slate-400 p-1.5 text-center font-bold w-12">{val as React.ReactNode}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <table className="w-full text-xs border-collapse border border-slate-900">
                  <thead>
                    <tr className="bg-slate-100"><th colSpan={2} className="border border-slate-900 p-1.5 uppercase">Psychomotor (1-5)</th></tr>
                  </thead>
                  <tbody>
                    {result.scores[0] && Object.entries(result.scores[0].psychomotorTraits || {}).map(([trait, val]) => (
                      <tr key={trait}>
                        <td className="border border-slate-400 p-1.5">{trait}</td>
                        <td className="border border-slate-400 p-1.5 text-center font-bold w-12">{val as React.ReactNode}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="col-span-2 space-y-6">
                
                {/* Result Summary Box */}
                <div className="border-2 border-slate-900 p-4">
                  <h3 className="font-bold uppercase border-b-2 border-slate-900 pb-2 mb-4 text-center">Result Summary</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex justify-between">
                      <span className="font-semibold">Total Score:</span>
                      <span className="font-bold text-lg">{result.summary?.totalScore || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold">Position in Class:</span>
                      <span className="font-bold text-lg">{result.summary?.position || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-semibold">Class Average:</span>
                      <span className="font-bold">{result.summary?.average || 0}</span>
                    </div>
                  </div>
                </div>

                {/* Remarks & Signatures */}
                <div className="space-y-6 mt-8">
                  <div>
                    <p className="text-sm font-semibold mb-2">Form Teacher's Remark:</p>
                    <div className="border-b border-slate-400 border-dashed h-6 w-full"></div>
                    <p className="text-xs mt-1 uppercase text-slate-500">Sign: ....................................... ({result.student.formTeacher || 'Teacher'})</p>
                  </div>
                  <div>
                    <p className="text-sm font-semibold mb-2">Principal's Remark:</p>
                    <div className="border-b border-slate-400 border-dashed h-6 w-full"></div>
                    <p className="text-xs mt-1 uppercase text-slate-500">Sign: .......................................</p>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  )
}
