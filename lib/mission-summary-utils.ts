import type { Mission, Expense } from "@/lib/types"
import type { CurrencyService } from "@/lib/currency"

export const getMissionSummary = (mission: Mission, expenses: Expense[], currencyService: CurrencyService) => {
  if (!mission) return null

  const missionExpenses = expenses.filter((e) => e.missionId === mission.id)
  const totalSpent = missionExpenses.reduce((sum, e) => sum + e.amountUSD, 0)
  const budgetUSD =
    mission.budgetCurrency === "USD"
      ? mission.approvedBudget
      : currencyService.convertToUSD(mission.approvedBudget, mission.budgetCurrency)

  const percentage = (totalSpent / budgetUSD) * 100

  return {
    mission,
    totalSpent,
    budgetUSD,
    percentage: Math.min(percentage, 100),
    remaining: Math.max(budgetUSD - totalSpent, 0),
  }
}
