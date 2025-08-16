"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Edit, Trash2 } from "lucide-react"
import { format } from "date-fns"
import type { Expense, Mission, User } from "@/lib/types"
import { CurrencyService } from "@/lib/currency"

interface ExpenseDetailCardProps {
  expense: Expense
  mission: Mission | undefined
  user: User
  onBack: () => void
  onEdit: (expense: Expense) => void
  onDelete: (expenseId: string) => void
}

export function ExpenseDetailCard({ expense, mission, user, onBack, onEdit, onDelete }: ExpenseDetailCardProps) {
  const currencyService = CurrencyService.getInstance()
  const expenseCurrency = currencyService.getCurrencies().find((c) => c.code === expense.currency)
  const isGeneral = expense.missionId === "general"
  const colorTag = isGeneral ? "#64748b" : mission?.colorTag || "#64748b"

  const canEditDelete = user.role === "manager" || user.id === expense.userId

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Expense Details</h1>
          <p className="text-muted-foreground">Full information about this expense</p>
        </div>
      </div>

      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colorTag }} />
              {isGeneral ? "General Expense" : mission?.name || "Unknown Mission"}
            </CardTitle>
            {canEditDelete && (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => onEdit(expense)}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                <Button variant="destructive" size="sm" onClick={() => onDelete(expense.id)}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </div>
            )}
          </div>
          <CardDescription>Recorded on {format(new Date(expense.date), "PPP")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Amount</p>
              <p className="text-lg font-semibold">
                {expenseCurrency?.symbol}
                {expense.amount.toLocaleString()} {expense.currency}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Amount (USD)</p>
              <p className="text-lg font-semibold">${expense.amountUSD.toLocaleString()} USD</p>
            </div>
          </div>

          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Description</p>
            <p className="text-base">{expense.description}</p>
          </div>

          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">Receipt Number</p>
            <p className="text-base font-mono">{expense.receiptNumber || "N/A"}</p>
          </div>

          {expense.receiptImage && (
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Receipt Photo</p>
              <img
                src={expense.receiptImage || "/placeholder.svg"}
                alt="Receipt"
                className="w-full max-w-md rounded-lg border object-cover cursor-pointer"
                onClick={() => window.open(expense.receiptImage, "_blank")}
              />
              <p className="text-xs text-muted-foreground mt-1">Click to view full size</p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Recorded By</p>
              <p className="text-base">
                {user.firstName} {user.lastName} (ID: {expense.userId})
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Created At</p>
              <p className="text-base">{format(new Date(expense.createdAt), "PPP p")}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
