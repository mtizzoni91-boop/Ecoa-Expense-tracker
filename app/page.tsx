"use client"

import { useState, useEffect } from "react"
import { authServiceInstance } from "@/lib/auth"
import { CurrencyService } from "@/lib/currency"
import { MissionForm } from "@/components/missions/mission-form"
import { ExpenseForm } from "@/components/expenses/expense-form"
import { ExpenseFiltersComponent } from "@/components/expenses/expense-filters"
import { MissionDetail } from "@/components/missions/mission-detail"
import { UserSettings } from "@/components/user-profile/user-settings"
import { ExpenseDetailCard } from "@/components/expenses/expense-detail-card"
import { UserManagement } from "@/components/user-management/user-management"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Plus,
  LogOut,
  Settings,
  Target,
  Edit,
  Trash2,
  Archive,
  Users,
  DollarSign,
  Eye,
  ArchiveRestore,
  FileSpreadsheet,
  UserCircle,
  Menu,
  X,
} from "lucide-react"
import { format, isAfter, isBefore, parseISO } from "date-fns"
import type { Mission, Expense, AuthState, ExpenseFilters } from "@/lib/types"
import { getCountryByName } from "@/lib/countries"
import { generateMissionCode } from "@/lib/mission-utils"
import { generateReceiptNumber } from "@/lib/expense-utils"
import { getMissionSummary } from "@/lib/mission-summary-utils"

export default function ExpenseTracker() {
  const authService = authServiceInstance
  const currencyService = CurrencyService.getInstance()

  const [authState, setAuthState] = useState<AuthState>(authService.getAuthState())
  const [currentView, setCurrentView] = useState<"dashboard" | "user-settings">("dashboard")
  const [showMissionForm, setShowMissionForm] = useState(false)
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [showMissionDetail, setShowMissionDetail] = useState<string | null>(null)
  const [showExpenseDetail, setShowExpenseDetail] = useState<string | null>(null)
  const [editingMission, setEditingMission] = useState<Mission | undefined>()
  const [editingExpense, setEditingExpense] = useState<Expense | undefined>()
  const [preselectedMissionId, setPreselectedMissionId] = useState<string | undefined>()
  const [missions, setMissions] = useState<Mission[]>([])
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [showArchivedMissions, setShowArchivedMissions] = useState(false)
  const [showUserSettings, setShowUserSettings] = useState(false)
  const [showDeletedMissions, setShowDeletedMissions] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isMobileMenuOpen && !(event.target as Element).closest('.mobile-menu')) {
        setIsMobileMenuOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isMobileMenuOpen])

  // Filters
  const [expenseFilters, setExpenseFilters] = useState<ExpenseFilters>({
    dateFrom: undefined,
    dateTo: undefined,
    mission: "all",
    currency: "all",
    user: "all",
  })

  // Admin filters
  const [adminFilters, setAdminFilters] = useState<ExpenseFilters>({
    dateFrom: undefined,
    dateTo: undefined,
    mission: "all",
    currency: "all",
    user: "all",
  })

  useEffect(() => {
    // Auto-login the first user (admin) if no user is logged in
    if (!authService.getCurrentUser()) {
      const allUsers = authService.getAllUsers()
      if (allUsers.length > 0) {
        // Auto-login the first user (usually admin)
        authService.autoLogin(allUsers[0].id)
      }
    }

    authService.init()

    const unsubscribe = authService.subscribe((state) => {
      setAuthState(state)
    })

    loadMockData()

    return unsubscribe
  }, [])

  const loadMockData = () => {
    const mockMissions: Mission[] = [
      {
        id: "1",
        name: "Emergency Relief Syria",
        country: "Syria",
        startDate: "2024-01-01",
        endDate: "2024-06-30",
        approvedBudget: 50000,
        budgetCurrency: "USD",
        colorTag: "#ef4444",
        createdBy: "3",
        isActive: true,
        isArchived: false,
        isDeleted: false, // Default to false
        createdAt: "2024-01-01T00:00:00Z",
        missionCode: "SY1",
        advancedBalance: 5000,
        advancedBalanceCurrency: "USD",
      },
      {
        id: "2",
        name: "Clean Water Project Kenya",
        country: "Kenya",
        startDate: "2024-02-01",
        endDate: "2024-08-31",
        approvedBudget: 75000,
        budgetCurrency: "USD",
        colorTag: "#22c55e",
        createdBy: "1",
        isActive: true,
        isArchived: false,
        isDeleted: false, // Default to false
        createdAt: "2024-02-01T00:00:00Z",
        missionCode: "KE1",
        advancedBalance: 10000,
        advancedBalanceCurrency: "KES",
      },
      {
        id: "3",
        name: "Education Support Lebanon",
        country: "Lebanon",
        startDate: "2024-03-01",
        endDate: "2024-09-30",
        approvedBudget: 30000,
        budgetCurrency: "USD",
        colorTag: "#3b82f6",
        createdBy: "1",
        isActive: true,
        isArchived: false,
        isDeleted: false, // Default to false
        createdAt: "2024-03-01T00:00:00Z",
        missionCode: "LB1",
      },
      {
        id: "4",
        name: "Healthcare Initiative Jordan",
        country: "Jordan",
        startDate: "2023-10-01",
        endDate: "2024-03-31",
        approvedBudget: 40000,
        budgetCurrency: "USD",
        colorTag: "#8b5cf6",
        createdBy: "1",
        isActive: false,
        isArchived: true,
        isDeleted: false, // Archived, not deleted
        createdAt: "2023-10-01T00:00:00Z",
        missionCode: "JO1",
      },
      {
        id: "5",
        name: "Test Deleted Mission",
        country: "Germany",
        startDate: "2023-01-01",
        endDate: "2023-01-31",
        approvedBudget: 1000,
        budgetCurrency: "USD",
        colorTag: "#94a3b8",
        createdBy: "3",
        isActive: false,
        isArchived: false,
        isDeleted: true, // This mission is in the dustbin
        createdAt: "2023-01-01T00:00:00Z",
        missionCode: "DE1",
      },
    ]

    const mockExpenses: Expense[] = [
      {
        id: "1",
        userId: "3",
        missionId: "1",
        date: "2024-01-15",
        currency: "SYP",
        amount: 150000,
        amountUSD: 1200,
        description: "Medical supplies and equipment for emergency response",
        createdAt: "2024-01-15T10:00:00Z",
        updatedAt: "2024-01-15T10:00:00Z",
        receiptNumber: "001-SY1",
      },
      {
        id: "2",
        userId: "3",
        missionId: "1",
        date: "2024-01-20",
        currency: "USD",
        amount: 800,
        amountUSD: 800,
        description: "Transportation costs for relief team",
        createdAt: "2024-01-20T14:30:00Z",
        updatedAt: "2024-01-20T14:30:00Z",
        receiptNumber: "002-SY1",
      },
      {
        id: "3",
        userId: "1",
        missionId: "2",
        date: "2024-02-10",
        currency: "KES",
        amount: 54000,
        amountUSD: 500,
        description: "Water pump installation materials",
        createdAt: "2024-02-10T09:15:00Z",
        updatedAt: "2024-02-10T09:15:00Z",
        receiptNumber: "001-KE1",
      },
      {
        id: "4",
        userId: "3",
        missionId: "general",
        date: "2024-01-25",
        currency: "USD",
        amount: 250,
        amountUSD: 250,
        description: "Office supplies and administrative costs",
        createdAt: "2024-01-25T16:45:00Z",
        updatedAt: "2024-01-25T16:45:00Z",
        receiptNumber: "001-GEN",
      },
      {
        id: "5",
        userId: "2",
        missionId: "3",
        date: "2024-03-05",
        currency: "LBP",
        amount: 3768750,
        amountUSD: 2500,
        description: "Educational materials and school supplies",
        createdAt: "2024-03-05T11:20:00Z",
        updatedAt: "2024-03-05T11:20:00Z",
        receiptNumber: "001-LB1",
      },
    ]

    setMissions(mockMissions)
    setExpenses(mockExpenses)
  }



  const handleSignOut = () => {
    authService.signOut()
    setCurrentView("dashboard")
  }

  const handleSaveMission = (missionData: Omit<Mission, "id" | "createdAt" | "missionCode" | "isDeleted">) => {
    if (editingMission) {
      setMissions(
        missions.map((m) =>
          m.id === editingMission.id
            ? {
                ...missionData,
                id: editingMission.id,
                createdAt: editingMission.createdAt,
                missionCode: editingMission.missionCode,
                isDeleted: editingMission.isDeleted, // Preserve deleted status on edit
              }
            : m,
        ),
      )
    } else {
      const newMissionCode = generateMissionCode(missionData.name, missionData.country, missions)
      const newMission: Mission = {
        ...missionData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        missionCode: newMissionCode,
        isDeleted: false, // New missions are not deleted
      }
      setMissions([...missions, newMission])
    }

    setShowMissionForm(false)
    setEditingMission(undefined)
    setShowMissionDetail(null)
  }

  const handleSaveExpense = (expenseData: Omit<Expense, "id" | "createdAt" | "updatedAt" | "receiptNumber">) => {
    const targetMission = missions.find((m) => m.id === expenseData.missionId)
    const missionCode = targetMission?.missionCode || (expenseData.missionId === "general" ? "GEN" : "UNKNOWN")
    const newReceiptNumber = generateReceiptNumber(expenseData.missionId, missionCode, expenses)

    if (editingExpense) {
      setExpenses(
        expenses.map((e) =>
          e.id === editingExpense.id
            ? {
                ...expenseData,
                id: editingExpense.id,
                createdAt: editingExpense.createdAt,
                updatedAt: new Date().toISOString(),
                receiptNumber: editingExpense.receiptNumber,
                receiptName: editingExpense.receiptNumber
                  ? `${editingExpense.receiptNumber}.jpg`
                  : expenseData.receiptName,
              }
            : e,
        ),
      )
    } else {
      const newExpense: Expense = {
        ...expenseData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        receiptNumber: newReceiptNumber,
        receiptName: expenseData.receiptImage ? `${newReceiptNumber}.jpg` : undefined,
      }
      setExpenses([...expenses, newExpense])

      if (authState.user) {
        const updatedUser = { ...authState.user, lastCurrency: expenseData.currency }
        authService.updateUser(updatedUser)
      }
    }

    setShowExpenseForm(false)
    setEditingExpense(undefined)
    setPreselectedMissionId(undefined)
    setShowMissionDetail(null)
  }

  const handleDeleteExpense = (expenseId: string) => {
    if (confirm("Are you sure you want to delete this expense?")) {
      setExpenses(expenses.filter((e) => e.id !== expenseId))
    }
  }

  const handleArchiveMission = (missionId: string) => {
    if (confirm("Are you sure you want to archive this mission?")) {
      setMissions(
        missions.map((m) => (m.id === missionId ? { ...m, isArchived: true, isActive: false, isDeleted: false } : m)),
      )
    }
  }

  const handleRestoreMission = (missionId: string) => {
    if (confirm("Are you sure you want to restore this mission?")) {
      setMissions(
        missions.map((m) => (m.id === missionId ? { ...m, isArchived: false, isActive: true, isDeleted: false } : m)),
      )
    }
  }

  const handleSoftDeleteMission = (missionId: string) => {
    if (confirm("Are you sure you want to move this mission to the Dust Bin?")) {
      setMissions(
        missions.map((m) => (m.id === missionId ? { ...m, isDeleted: true, isActive: false, isArchived: false } : m)),
      )
    }
  }

  const handlePermanentDeleteMission = (missionId: string) => {
    if (confirm("Are you sure you want to permanently delete this mission? This action cannot be undone.")) {
      setMissions(missions.filter((m) => m.id !== missionId))
      // Also delete associated expenses
      setExpenses(expenses.filter((e) => e.missionId !== missionId))
    }
  }

  const getFilteredExpenses = (filters: ExpenseFilters = expenseFilters) => {
    let filtered = expenses

    if (authState.user?.role === "user") {
      filtered = filtered.filter((e) => e.userId === authState.user?.id)
    }

    if (filters.dateFrom) {
      filtered = filtered.filter(
        (e) => isAfter(parseISO(e.date), parseISO(filters.dateFrom!)) || e.date === filters.dateFrom,
      )
    }

    if (filters.dateTo) {
      filtered = filtered.filter(
        (e) => isBefore(parseISO(e.date), parseISO(filters.dateTo!)) || e.date === filters.dateTo,
      )
    }

    if (filters.mission !== "all") {
      filtered = filtered.filter((e) => e.missionId === filters.mission)
    }

    if (filters.currency !== "all") {
      filtered = filtered.filter((e) => e.currency === filters.currency)
    }

    if (filters.user !== "all") {
      filtered = filtered.filter((e) => e.userId === filters.user)
    }

    return filtered.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }

  const exportAdminExpenses = () => {
    const filteredExpenses = getFilteredExpenses(adminFilters)
    const headers = [
      "Date",
      "User",
      "Mission",
      "Amount",
      "Currency",
      "USD Amount",
      "Description",
      "Receipt",
      "Receipt Number",
    ]
    const csvContent = [
      headers.join(","),
      ...filteredExpenses.map((expense) => {
        const mission = missions.find((m) => m.id === expense.missionId)
        const isGeneral = expense.missionId === "general"
        const expenseUser = authService.getAllUsers().find((u) => u.id === expense.userId)
        return [
          expense.date,
          expenseUser?.firstName ? `${expenseUser.firstName} ${expenseUser.lastName}` : `User ${expense.userId}`,
          isGeneral ? "General" : mission?.name || "Unknown",
          expense.amount,
          expense.currency,
          expense.amountUSD.toFixed(2),
          `"${expense.description.replace(/"/g, '""')}"`,
          expense.receiptName || "No receipt",
          expense.receiptNumber || "N/A",
        ].join(",")
      }),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `admin-expenses-${format(new Date(), "yyyy-MM-dd")}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  if (authState.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <img src="/ecoa-logo.png" alt="ECOA Logo" className="h-16 w-auto mx-auto mb-4" />
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  // Auto-login if not authenticated
  if (!authState.isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <img src="/ecoa-logo.png" alt="ECOA Logo" className="h-16 w-auto mx-auto mb-4" />
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  if (showMissionForm) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <MissionForm
          mission={editingMission}
          onSave={handleSaveMission}
          onCancel={() => {
            setShowMissionForm(false)
            setEditingMission(undefined)
          }}
        />
      </div>
    )
  }

  if (showExpenseForm) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <ExpenseForm
          expense={editingExpense}
          missions={missions}
          user={authState.user!}
          preselectedMissionId={preselectedMissionId}
          onSave={handleSaveExpense}
          onCancel={() => {
            setShowExpenseForm(false)
            setEditingExpense(undefined)
            setPreselectedMissionId(undefined)
          }}
        />
      </div>
    )
  }

  if (showUserSettings) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <UserSettings
          currentUser={authState.user!}
          onBack={() => {
            setShowUserSettings(false)
            setCurrentView("dashboard")
          }}
        />
      </div>
    )
  }

  if (showMissionDetail) {
    const mission = missions.find((m) => m.id === showMissionDetail)
    const missionExpenses = expenses.filter((e) => e.missionId === showMissionDetail)

    if (!mission) {
      setShowMissionDetail(null)
      return null
    }

    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <MissionDetail
          mission={mission}
          expenses={missionExpenses}
          user={authState.user!}
          onBack={() => setShowMissionDetail(null)}
          onEditMission={() => {
            setEditingMission(mission)
            setShowMissionForm(true)
          }}
          onAddExpense={() => {
            setPreselectedMissionId(mission.id)
            setShowExpenseForm(true)
          }}
          onEditExpense={(expense) => {
            setEditingExpense(expense)
            setShowExpenseForm(true)
          }}
          onDeleteExpense={handleDeleteExpense}
          onSoftDeleteMission={handleSoftDeleteMission} // Pass soft delete handler
          onShowUserSettings={() => setShowUserSettings(true)}
        />
      </div>
    )
  }

  if (showExpenseDetail) {
    const expense = expenses.find((e) => e.id === showExpenseDetail)
    const missionForExpense = missions.find((m) => m.id === expense?.missionId)

    if (!expense || !authState.user) {
      setShowExpenseDetail(null)
      return null
    }

    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <ExpenseDetailCard
          expense={expense}
          mission={missionForExpense}
          user={authState.user}
          onBack={() => setShowExpenseDetail(null)}
          onEdit={(exp) => {
            setEditingExpense(exp)
            setShowExpenseForm(true)
            setShowExpenseDetail(null)
          }}
          onDelete={(expId) => {
            handleDeleteExpense(expId)
            setShowExpenseDetail(null)
          }}
        />
      </div>
    )
  }

  const activeMissions = missions.filter((m) => m.isActive && !m.isArchived && !m.isDeleted)
  const archivedMissions = missions.filter((m) => m.isArchived && !m.isDeleted)
  const deletedMissions = missions.filter((m) => m.isDeleted) // Missions in the dust bin

  const displayedMissions = showArchivedMissions ? archivedMissions : activeMissions
  const filteredExpenses = getFilteredExpenses()
  const adminFilteredExpenses = getFilteredExpenses(adminFilters)
  const isAdmin = authState.user?.role === "manager" || authState.user?.role === "observer"

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img src="/ecoa-logo.png" alt="ECOA Logo" className="h-8 w-auto" />
              <div className="hidden sm:block">
                <h1 className="text-lg font-bold">Mission Expenses</h1>
                <p className="text-xs text-muted-foreground">
                  Welcome, {authState.user?.firstName} {authState.user?.lastName} ({authState.user?.role})
                </p>
              </div>
              <div className="sm:hidden">
                <h1 className="text-base font-bold">ECOA</h1>
                <p className="text-xs text-muted-foreground">{authState.user?.firstName}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => setShowUserSettings(true)} className="hidden sm:flex">
                <UserCircle className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="hidden sm:flex">
                <LogOut className="h-4 w-4" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="mobile-menu sm:hidden"
              >
                {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="mobile-menu sm:hidden border-t bg-white shadow-lg">
            <div className="px-4 py-3 space-y-2">
              <div className="text-sm font-medium text-muted-foreground mb-2">
                Quick Actions
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setShowExpenseForm(true)
                  setIsMobileMenuOpen(false)
                }}
                className="w-full justify-start"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Expense
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setShowMissionForm(true)
                  setIsMobileMenuOpen(false)
                }}
                className="w-full justify-start"
              >
                <Target className="h-4 w-4 mr-2" />
                New Mission
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setShowUserSettings(true)
                  setIsMobileMenuOpen(false)
                }}
                className="w-full justify-start"
              >
                <UserCircle className="h-4 w-4 mr-2" />
                Settings
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  handleSignOut()
                  setIsMobileMenuOpen(false)
                }}
                className="w-full justify-start"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        )}
      </div>

      <div className="container mx-auto p-2 sm:p-4 max-w-7xl pb-20">
        <Tabs defaultValue="dashboard" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 overflow-x-auto">
            <TabsTrigger value="dashboard" className="text-xs sm:text-sm">Dashboard</TabsTrigger>
            <TabsTrigger value="missions" className="text-xs sm:text-sm">Missions</TabsTrigger>
            {isAdmin && <TabsTrigger value="admin" className="text-xs sm:text-sm">Admin</TabsTrigger>}
            {isAdmin && <TabsTrigger value="users" className="text-xs sm:text-sm">Users</TabsTrigger>}
            {isAdmin && <TabsTrigger value="dustbin" className="text-xs sm:text-sm">Dust Bin</TabsTrigger>}
          </TabsList>

          <TabsContent value="dashboard" className="space-y-4">
            {/* Mission Summaries */}
            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {activeMissions.map((mission) => {
                const summary = getMissionSummary(mission, expenses, currencyService)
                if (!summary) return null

                const country = getCountryByName(mission.country)
                const percentage = summary.percentage
                const progressColor = percentage < 70 ? "#22c55e" : percentage < 90 ? "#eab308" : "#ef4444"

                return (
                  <Card
                    key={mission.id}
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setShowMissionDetail(mission.id)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: mission.colorTag }} />
                          <CardTitle className="text-lg">{mission.name}</CardTitle>
                        </div>
                        <Badge variant="outline">
                          <span className="mr-1">{country?.flag}</span>
                          {mission.country}
                        </Badge>
                      </div>
                      <CardDescription>
                        {format(new Date(mission.startDate), "MMM dd")} -{" "}
                        {format(new Date(mission.endDate), "MMM dd, yyyy")}
                        {mission.missionCode && (
                          <>
                            {" "}
                            • <span className="font-mono">{mission.missionCode}</span>
                          </>
                        )}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span>Budget Progress</span>
                          <span className="font-medium text-lg">{summary.percentage.toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className="h-3 rounded-full transition-all duration-300"
                            style={{
                              width: `${Math.min(summary.percentage, 100)}%`,
                              backgroundColor: progressColor,
                            }}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Spent</p>
                            <p className="font-medium">${summary.totalSpent.toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Remaining</p>
                            <p className="font-medium">${summary.remaining.toLocaleString()}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* All Expenses Table (moved from Admin tab) */}
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <CardTitle>All Expenses</CardTitle>
                    <CardDescription>
                      Complete expense overview - {filteredExpenses.length} expense
                      {filteredExpenses.length !== 1 ? "s" : ""} found
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <ExpenseFiltersComponent
                      filters={expenseFilters}
                      missions={missions}
                      onFiltersChange={setExpenseFilters}
                      showUserFilter={isAdmin}
                      compact={true}
                    />
                    <Button onClick={exportAdminExpenses} variant="outline" size="sm">
                      <FileSpreadsheet className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="min-w-[800px] sm:min-w-0">
                    <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>User</TableHead>
                        <TableHead>Mission</TableHead>
                        <TableHead>Receipt No.</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>USD Amount</TableHead>
                        <TableHead>Description</TableHead>
                        <TableHead>Receipt</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredExpenses.map((expense) => {
                        const mission = missions.find((m) => m.id === expense.missionId)
                        const isGeneral = expense.missionId === "general"
                        const colorTag = isGeneral ? "#64748b" : mission?.colorTag || "#64748b"
                        const expenseUser = authService.getAllUsers().find((u) => u.id === expense.userId)

                        return (
                          <TableRow key={expense.id}>
                            <TableCell>{expense.date}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{expenseUser?.firstName || `User ${expense.userId}`}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colorTag }} />
                                <span>{isGeneral ? "General" : mission?.name || "Unknown"}</span>
                              </div>
                            </TableCell>
                            <TableCell className="font-mono">{expense.receiptNumber || "N/A"}</TableCell>
                            <TableCell>
                              {currencyService.getCurrencies().find((c) => c.code === expense.currency)?.symbol}
                              {expense.amount.toLocaleString()} {expense.currency}
                            </TableCell>
                            <TableCell>${expense.amountUSD.toLocaleString()}</TableCell>
                            <TableCell className="max-w-[200px] truncate">{expense.description}</TableCell>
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
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    setEditingExpense(expense)
                                    setShowExpenseForm(true)
                                  }}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleDeleteExpense(expense.id)}>
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="missions" className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">Missions</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowArchivedMissions(!showArchivedMissions)}
                  className="mt-1 -ml-2"
                >
                  {showArchivedMissions ? (
                    <>
                      <Eye className="h-4 w-4 mr-2" />
                      Show Active
                    </>
                  ) : (
                    <>
                      <Archive className="h-4 w-4 mr-2" />
                      Show Archived
                    </>
                  )}
                </Button>
              </div>
              <Button onClick={() => setShowMissionForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                New Mission
              </Button>
            </div>

            <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {displayedMissions.map((mission) => {
                const summary = getMissionSummary(mission, expenses, currencyService)
                const country = getCountryByName(mission.country)
                const percentage = summary?.percentage || 0
                const progressColor = percentage < 70 ? "#22c55e" : percentage < 90 ? "#eab308" : "#ef4444"

                return (
                  <Card
                    key={mission.id}
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setShowMissionDetail(mission.id)}
                  >
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: mission.colorTag }} />
                          <CardTitle className="text-lg">{mission.name}</CardTitle>
                        </div>
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={(e) => {
                              e.stopPropagation()
                              setEditingMission(mission)
                              setShowMissionForm(true)
                            }}
                            className="h-8 w-8"
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          {mission.isActive ? (
                            <Badge className="bg-green-100 text-green-800">Active</Badge>
                          ) : (
                            <Badge variant="secondary">Archived</Badge>
                          )}
                        </div>
                      </div>
                      <CardDescription>
                        <div className="flex items-center gap-2 text-sm">
                          <span className="text-lg">{country?.flag}</span>
                          <span>{mission.country}</span>
                          {mission.missionCode && (
                            <>
                              {" "}
                              • <span className="font-mono">{mission.missionCode}</span>
                            </>
                          )}
                        </div>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="text-sm">
                          <div className="flex justify-between mb-1">
                            <span>Duration:</span>
                            <span>
                              {format(new Date(mission.startDate), "MMM dd")} -{" "}
                              {format(new Date(mission.endDate), "MMM dd, yyyy")}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Budget:</span>
                            <span>
                              {currencyService.getCurrencies().find((c) => c.code === mission.budgetCurrency)?.symbol}
                              {mission.approvedBudget.toLocaleString()} {mission.budgetCurrency}
                              {mission.budgetCurrency !== "USD" && summary && (
                                <span className="text-muted-foreground text-xs block">
                                  ≈ ${summary.budgetUSD.toLocaleString()} USD
                                </span>
                              )}
                            </span>
                          </div>
                          {mission.advancedBalance !== undefined && (
                            <div className="flex justify-between">
                              <span>Advanced:</span>
                              <span>
                                {
                                  currencyService
                                    .getCurrencies()
                                    .find((c) => c.code === mission.advancedBalanceCurrency)?.symbol
                                }
                                {mission.advancedBalance.toLocaleString()} {mission.advancedBalanceCurrency}
                                {mission.advancedBalanceCurrency !== "USD" && (
                                  <span className="text-muted-foreground text-xs block">
                                    ≈ $
                                    {currencyService
                                      .convertToUSD(mission.advancedBalance, mission.advancedBalanceCurrency || "USD")
                                      .toLocaleString()}{" "}
                                    USD
                                  </span>
                                )}
                              </span>
                            </div>
                          )}
                        </div>

                        {summary && (
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Progress:</span>
                              <span className="font-medium">{summary.percentage.toFixed(1)}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="h-2 rounded-full transition-all duration-300"
                                style={{
                                  width: `${Math.min(summary.percentage, 100)}%`,
                                  backgroundColor: progressColor,
                                }}
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex gap-2 mt-4" onClick={(e) => e.stopPropagation()}>
                          {mission.isArchived ? (
                            <Button variant="outline" size="sm" onClick={() => handleRestoreMission(mission.id)}>
                              <ArchiveRestore className="h-3 w-3 mr-1" />
                              Restore
                            </Button>
                          ) : (
                            <Button variant="outline" size="sm" onClick={() => handleArchiveMission(mission.id)}>
                              <Archive className="h-3 w-3 mr-1" />
                              Archive
                            </Button>
                          )}
                          <Button variant="destructive" size="sm" onClick={() => handleSoftDeleteMission(mission.id)}>
                            <Trash2 className="h-3 w-3 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          {isAdmin && (
            <TabsContent value="admin" className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <h2 className="text-2xl font-bold">Admin Dashboard</h2>
                <div className="flex gap-2">
                  <Button variant="outline">
                    <Settings className="h-4 w-4 mr-2" />
                    Settings
                  </Button>
                </div>
              </div>

              {/* Admin Stats */}
              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="text-2xl font-bold">
                          ${adminFilteredExpenses.reduce((sum, e) => sum + e.amountUSD, 0).toLocaleString()}
                        </p>
                        <p className="text-sm text-muted-foreground">Total Spent (USD)</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Target className="h-5 w-5 text-orange-600" />
                      <div>
                        <p className="text-2xl font-bold">{activeMissions.length}</p>
                        <p className="text-sm text-muted-foreground">Active Missions</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-purple-600" />
                      <div>
                        <p className="text-2xl font-bold">{authService.getAllUsers().length}</p>
                        <p className="text-sm text-muted-foreground">Total Users</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* All Expenses Table (Admin specific, if needed, but now moved to Dashboard) */}
              {/* This section is intentionally left empty as the table is moved to the dashboard tab */}
            </TabsContent>
          )}

          {isAdmin && (
            <TabsContent value="users" className="space-y-4">
              <UserManagement currentUser={authState.user!} />
            </TabsContent>
          )}

          {isAdmin && (
            <TabsContent value="dustbin" className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold">Dust Bin (Deleted Missions)</h2>
                  <p className="text-muted-foreground">Missions marked for permanent deletion.</p>
                </div>
              </div>

              <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                {deletedMissions.length === 0 ? (
                  <div className="col-span-full text-center py-8 text-muted-foreground">
                    <Trash2 className="mx-auto h-12 w-12 mb-4 opacity-50" />
                    <p>No missions in the Dust Bin.</p>
                  </div>
                ) : (
                  deletedMissions.map((mission) => {
                    const country = getCountryByName(mission.country)
                    return (
                      <Card key={mission.id} className="border-l-4 border-l-red-500">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full bg-red-500" />
                              <CardTitle className="text-lg">{mission.name}</CardTitle>
                            </div>
                            <Badge variant="destructive">Deleted</Badge>
                          </div>
                          <CardDescription>
                            <div className="flex items-center gap-2 text-sm">
                              <span className="text-lg">{country?.flag}</span>
                              <span>{mission.country}</span>
                              {mission.missionCode && (
                                <>
                                  {" "}
                                  • <span className="font-mono">{mission.missionCode}</span>
                                </>
                              )}
                            </div>
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3">
                            <div className="text-sm">
                              <div className="flex justify-between mb-1">
                                <span>Created:</span>
                                <span>{format(new Date(mission.createdAt), "MMM dd, yyyy")}</span>
                              </div>
                            </div>
                            <div className="flex gap-2 mt-4">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleRestoreMission(mission.id)} // Re-use restore logic
                              >
                                <ArchiveRestore className="h-3 w-3 mr-1" />
                                Restore
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handlePermanentDeleteMission(mission.id)}
                              >
                                <Trash2 className="h-3 w-3 mr-1" />
                                Delete Forever
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    )
                  })
                )}
              </div>
            </TabsContent>
          )}
        </Tabs>
      </div>

      {/* Large Floating Action Button - Only show on dashboard and when not in mission detail */}
      {!showMissionDetail && !showExpenseDetail && !showUserSettings && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50">
          <Button
            size="lg"
            className="rounded-full h-14 w-14 sm:h-16 sm:w-16 shadow-lg hover:shadow-xl transition-shadow"
            onClick={() => setShowExpenseForm(true)}
          >
            <Plus className="h-6 w-6 sm:h-8 sm:w-8" />
          </Button>
        </div>
      )}
    </div>
  )
}
