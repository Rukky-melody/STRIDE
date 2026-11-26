export function computeGrade(total: number): { grade: string; remark: string } {
  if (total >= 90) return { grade: 'A1', remark: 'Excellent' }
  if (total >= 80) return { grade: 'A2', remark: 'Excellent' }
  if (total >= 70) return { grade: 'B2', remark: 'Very Good' }
  if (total >= 60) return { grade: 'B3', remark: 'Good' }
  if (total >= 50) return { grade: 'C4', remark: 'Average' }
  if (total >= 40) return { grade: 'D', remark: 'Pass' }
  return { grade: 'F9', remark: 'Fail' }
}

export type StudentTotal = {
  studentId: string
  total: number
}

export type RankedResult = {
  studentId: string
  total: number
  position: string
}

function getOrdinalSuffix(i: number) {
  const j = i % 10, k = i % 100
  if (j == 1 && k != 11) return i + "st"
  if (j == 2 && k != 12) return i + "nd"
  if (j == 3 && k != 13) return i + "rd"
  return i + "th"
}

export function computePositions(scores: StudentTotal[]): RankedResult[] {
  // Sort descending
  const sorted = [...scores].sort((a, b) => b.total - a.total)
  const ranked: RankedResult[] = []

  let currentRank = 1
  for (let i = 0; i < sorted.length; i++) {
    if (i > 0 && sorted[i].total < sorted[i - 1].total) {
      currentRank = i + 1
    }
    ranked.push({
      studentId: sorted[i].studentId,
      total: sorted[i].total,
      position: getOrdinalSuffix(currentRank)
    })
  }

  return ranked
}

export type TermTotal = {
  term: string
  average: number
}

export function computeCumulativeAverage(terms: TermTotal[]): number {
  if (terms.length === 0) return 0
  const sum = terms.reduce((acc, curr) => acc + curr.average, 0)
  return Number((sum / terms.length).toFixed(2))
}

export function computePromotionalStatus(cumulativeAverage: number): 'PROMOTED' | 'REPEATED' | 'PENDING' {
  // Configurable threshold, default to 40% for promotion
  if (cumulativeAverage >= 40) {
    return 'PROMOTED'
  }
  return 'REPEATED'
}
