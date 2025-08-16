"use client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  ArrowLeft,
  Edit,
  Plus,
  FileText,
  FileSpreadsheet,
  Trash2,
  MapPin,
  DollarSign,
  Target,
  TrendingUp,
  Receipt,
} from "lucide-react"
import { format } from "date-fns"
import type { Mission, Expense, User } from "@/lib/types"
import { CurrencyService } from "@/lib/currency"
import { getCountryByName } from "@/lib/countries"
import { useState } from "react"
import { generateExpenseClaimCsv, generateExpenseListCsv } from "@/lib/excel-generator"
import { getMissionSummary } from "@/lib/mission-summary-utils" // Import getMissionSummary

interface MissionDetailProps {
  mission: Mission
  expenses: Expense[]
  user: User
  onBack: () => void
  onEditMission: () => void
  onAddExpense: () => void
  onEditExpense: (expense: Expense) => void
  onDeleteExpense: (expenseId: string) => void
  onSoftDeleteMission: (missionId: string) => void // New prop for soft delete
  onShowUserSettings: () => void
}

export function MissionDetail({
  mission,
  expenses,
  user,
  onBack,
  onEditMission,
  onAddExpense,
  onEditExpense,
  onDeleteExpense,
  onSoftDeleteMission, // Destructure new prop
  onShowUserSettings,
}: MissionDetailProps) {
  const currencyService = CurrencyService.getInstance()
  const country = getCountryByName(mission.country)
  const [isClaimDialogOpen, setIsClaimDialogOpen] = useState(false)

  // Calculate mission statistics using the utility function
  const summary = getMissionSummary(mission, expenses, currencyService)
  const totalSpent = summary?.totalSpent || 0
  const budgetUSD = summary?.budgetUSD || 0
  const budgetUsed = summary?.percentage || 0
  const remaining = summary?.remaining || 0

  // Advanced balance calculations
  const advancedBalanceUSD = mission.advancedBalance
    ? mission.advancedBalanceCurrency === "USD"
      ? mission.advancedBalance
      : currencyService.convertToUSD(mission.advancedBalance, mission.advancedBalanceCurrency || "USD")
    : 0

  const netBalance = advancedBalanceUSD - totalSpent
  const isOverAdvanced = netBalance < 0

  // Group expenses by currency
  const expensesByCurrency = expenses.reduce(
    (acc, expense) => {
      if (!acc[expense.currency]) {
        acc[expense.currency] = { total: 0, count: 0 }
      }
      acc[expense.currency].total += expense.amount
      acc[expense.currency].count += 1
      return acc
    },
    {} as Record<string, { total: number; count: number }>,
  )

  // Handle simple expense list export (CSV/Excel)
  const handleExportSimpleList = (exportType: "csv" | "excel") => {
    const filename = `${mission.name.replace(/[^a-zA-Z0-9]/g, "-")}-expenses-${format(new Date(), "yyyy-MM-dd")}.csv`
    const csvContent = generateExpenseListCsv(expenses, mission, filename)

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    a.click()
    window.URL.revokeObjectURL(url)
  }

  // Handle full expense claim export (CSV) - kept for potential future use or if other parts of app use it
  const handleExpenseClaim = (paymentMethod: "Mpesa" | "Bank Account") => {
    if (paymentMethod === "Bank Account" && (!user.bankDetails || !user.bankDetails.accountNumber)) {
      alert("Please register your bank account details in User Settings before claiming via Bank Account.")
      setIsClaimDialogOpen(false)
      onShowUserSettings()
      return
    }
    if (paymentMethod === "Mpesa" && !user.mpesaNumber) {
      alert("Please register your Mpesa Number in User Settings before claiming via Mpesa.")
      setIsClaimDialogOpen(false)
      onShowUserSettings()
      return
    }

    const filename = `${mission.name.replace(/[^a-zA-Z0-9]/g, "-")}-expense-claim-${format(
      new Date(),
      "yyyy-MM-dd",
    )}.csv`
    const csvContent = generateExpenseClaimCsv(expenses, mission, user, filename, paymentMethod)
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    a.click()
    window.URL.revokeObjectURL(url)
    setIsClaimDialogOpen(false)
  }

  // Handle PDF generation for simple list
  const generatePDF = () => {
    const printWindow = window.open("", "_blank")
    if (!printWindow) return

    const expenseRows = expenses
      .map(
        (expense) => `
      <tr>
        <td>${format(new Date(expense.date), "MMM dd, yyyy")}</td>
        <td>${expense.description}</td>
        <td>${expense.amount.toLocaleString()} ${expense.currency}</td>
        <td>$${expense.amountUSD.toFixed(2)}</td>
        <td>${expense.receiptNumber || "N/A"}</td>
      </tr>
    `,
      )
      .join("")

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${mission.name} - Expense Report</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .mission-info { margin-bottom: 20px; }
            .mission-info div { margin: 5px 0; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
            .summary { margin-top: 20px; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${mission.name}</h1>
            <h2>Expense Report</h2>
            <p>Generated on ${format(new Date(), "MMMM dd, yyyy")}</p>
          </div>
          
          <div class="mission-info">
            <div><strong>Mission Code:</strong> ${mission.missionCode}</div>
            <div><strong>Country:</strong> ${country?.flag} ${mission.country}</div>
            <div><strong>Duration:</strong> ${format(new Date(mission.startDate), "MMM dd, yyyy")} - ${format(
              new Date(mission.endDate),
              "MMM dd, yyyy",
            )}</div>
            <div><strong>Budget:</strong> ${mission.approvedBudget.toLocaleString()} ${mission.budgetCurrency}</div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Amount</th>
                <th>USD Amount</th>
                <th>Receipt No.</th>
              </tr>
            </thead>
            <tbody>
              ${expenseRows}
            </tbody>
          </table>

          <div class="summary">
            <h3>Summary</h3>
            <div><strong>Total Expenses:</strong> $${totalSpent.toFixed(2)} USD</div>
            <div><strong>Budget Remaining:</strong> $${remaining.toFixed(2)} USD</div>
            <div><strong>Budget Utilization:</strong> ${budgetUsed.toFixed(1)}%</div>
          </div>
        </body>
      </html>
    `)

    printWindow.document.close()
    printWindow.focus()
    setTimeout(() => {
      printWindow.print()
      printWindow.close()
    }, 250)
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <div className="w-4 h-4 rounded-full" style={{ backgroundColor: mission.colorTag }} />
              <h1 className="text-2xl font-bold">{mission.name}</h1>
              <Badge variant="outline">
                <span className="mr-1">{country?.flag}</span>
                {mission.country}
              </Badge>
              {mission.missionCode && (
                <Badge variant="secondary" className="font-mono">
                  {mission.missionCode}
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground mt-1">
              {format(new Date(mission.startDate), "MMM dd")} - {format(new Date(mission.endDate), "MMM dd, yyyy")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onEditMission}>
            <Edit className="h-4 w-4 mr-2" />
            Edit Mission
          </Button>
          <Button onClick={onAddExpense}>
            <Plus className="h-4 w-4 mr-2" />
            Add Expense
          </Button>
        </div>
      </div>

      {/* Mission Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold">${totalSpent.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Total Spent</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">${budgetUSD.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Total Budget</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-2xl font-bold">{budgetUsed.toFixed(1)}%</p>
                <p className="text-sm text-muted-foreground">Budget Used</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-2xl font-bold">{expenses.length}</p>
                <p className="text-sm text-muted-foreground">Total Expenses</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Budget Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Budget Progress</CardTitle>
          <CardDescription>
            ${totalSpent.toLocaleString()} of ${budgetUSD.toLocaleString()} USD spent ({budgetUsed.toFixed(1)}%)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Progress value={Math.min(budgetUsed, 100)} className="h-3" />
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Remaining Budget</p>
                <p className="text-lg font-semibold text-green-600">${remaining.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Days Remaining</p>
                <p className="text-lg font-semibold">
                  {Math.max(
                    0,
                    Math.ceil((new Date(mission.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)),
                  )}{" "}
                  days
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Advanced Balance Card (if applicable) */}
      {mission.advancedBalance && (
        <Card className={`border-l-4 ${isOverAdvanced ? "border-l-red-500" : "border-l-green-500"}`}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Advanced Balance Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-muted-foreground">Advanced Amount</p>
                <p className="text-lg font-semibold">
                  {currencyService.getCurrencies().find((c) => c.code === mission.advancedBalanceCurrency)?.symbol}
                  {mission.advancedBalance.toLocaleString()} {mission.advancedBalanceCurrency}
                  {mission.advancedBalanceCurrency !== "USD" && (
                    <span className="text-sm text-muted-foreground block">
                      ≈ ${advancedBalanceUSD.toLocaleString()} USD
                    </span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Spent</p>
                <p className="text-lg font-semibold">${totalSpent.toLocaleString()} USD</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">
                  {isOverAdvanced ? "Amount Over Advanced" : "Remaining Balance"}
                </p>
                <p className={`text-lg font-semibold ${isOverAdvanced ? "text-red-600" : "text-green-600"}`}>
                  ${Math.abs(netBalance).toLocaleString()} USD
                </p>
              </div>
            </div>
            {isOverAdvanced && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-800">
                  ⚠️ This mission has exceeded the advanced balance. Additional funding or reimbursement may be required.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Mission Details and Currency Breakdown */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Mission Details */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Mission Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Country:</span>
              <span className="flex items-center gap-1">
                <span>{country?.flag}</span>
                {mission.country}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Start Date:</span>
              <span>{format(new Date(mission.startDate), "MMM dd, yyyy")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">End Date:</span>
              <span>{format(new Date(mission.endDate), "MMM dd, yyyy")}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Duration:</span>
              <span>
                {Math.ceil(
                  (new Date(mission.endDate).getTime() - new Date(mission.startDate).getTime()) / (1000 * 60 * 60 * 24),
                )}{" "}
                days
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status:</span>
              <Badge className={mission.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                {mission.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Currency Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Currency Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(expensesByCurrency).map(([currency, data]) => {
                const currencyInfo = currencyService.getCurrencies().find((c) => c.code === currency)
                return (
                  <div key={currency} className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{currency}</span>
                      <Badge variant="outline" className="text-xs">
                        {data.count} expense{data.count !== 1 ? "s" : ""}
                      </Badge>
                    </div>
                    <span className="font-semibold">
                      {currencyInfo?.symbol}
                      {data.total.toLocaleString()}
                    </span>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* All Expenses Table - Moved here */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>All Expenses</CardTitle>
              <CardDescription>{expenses.length} expenses recorded</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={onAddExpense}>
                <Plus className="h-4 w-4 mr-2" />
                Add Expense
              </Button>
              <Button variant="outline" onClick={() => handleExportSimpleList("excel")}>
                <FileSpreadsheet className="h-4 w-4 mr-2" />
                Excel (CSV)
              </Button>
              <Button variant="outline" onClick={generatePDF}>
                <FileText className="h-4 w-4 mr-2" />
                PDF
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {expenses.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Receipt className="mx-auto h-12 w-12 mb-4 opacity-50" />
              <p>No expenses recorded yet</p>
              <Button onClick={onAddExpense} className="mt-4">
                <Plus className="h-4 w-4 mr-2" />
                Add First Expense
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>USD Amount</TableHead>
                    <TableHead>Receipt</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenses.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell>{format(new Date(expense.date), "MMM dd, yyyy")}</TableCell>
                      <TableCell className="max-w-[300px]">
                        <div>
                          <p className="font-medium">{expense.description}</p>
                          <p className="text-xs text-muted-foreground">Receipt: {expense.receiptNumber || "N/A"}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                          {currencyService.getCurrencies().find((c) => c.code === expense.currency)?.symbol}
                          {expense.amount.toLocaleString()} {expense.currency}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">${expense.amountUSD.toFixed(2)}</Badge>
                      </TableCell>
                      <TableCell>
                        {expense.receiptImage ? (
                          <img
                            src={expense.receiptImage || "/placeholder.svg"}
                            alt="Receipt"
                            className="w-8 h-8 object-cover rounded cursor-pointer"
                            onClick={() => window.open(expense.receiptImage, "_blank")}
                          />
                        ) : (
                          <span className="text-muted-foreground text-sm">No receipt</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="icon" onClick={() => onEditExpense(expense)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => onDeleteExpense(expense.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
