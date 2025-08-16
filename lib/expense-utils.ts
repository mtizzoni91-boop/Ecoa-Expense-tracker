import type { Expense } from "./types"

// In a real application, this would be persisted per mission in a database
// For mock, we'll use a simple in-memory map
const receiptNumberCounters: { [missionId: string]: number } = {}

export function generateReceiptNumber(missionId: string, missionCode: string, existingExpenses: Expense[]): string {
  // Find the highest existing sequential number for this mission
  const expensesForMission = existingExpenses.filter(
    (e) => e.missionId === missionId && e.receiptNumber?.endsWith(`-${missionCode}`),
  )
  let maxSeqNum = 0
  expensesForMission.forEach((e) => {
    const parts = e.receiptNumber?.match(/(\d+)-/)
    if (parts) {
      const seqNum = Number.parseInt(parts[1], 10)
      if (!isNaN(seqNum) && seqNum > maxSeqNum) {
        maxSeqNum = seqNum
      }
    }
  })

  const nextSeqNum = maxSeqNum + 1
  return `${String(nextSeqNum).padStart(3, "0")}-${missionCode}`
}
