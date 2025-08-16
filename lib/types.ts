export interface User {
  id: string
  firstName: string // Changed from username
  lastName: string // New field
  email: string
  role: "user" | "observer" | "manager"
  isVerified: boolean
  createdAt: string
  lastCurrency?: string
  jobTitle?: string // New field
  mpesaNumber?: string // New field
  bankDetails?: {
    // New field for bank details
    bankName: string
    accountName: string
    accountNumber: string
    bankCode?: string // Optional, e.g., SWIFT/BIC
  }
  password?: string // Added for mock authentication, in a real app, this would be hashed and not exposed
}

export interface Currency {
  code: string
  name: string
  symbol: string
  rate: number // Rate to USD
  lastUpdated: string
}

export interface Mission {
  id: string
  name: string
  country: string
  startDate: string
  endDate: string
  approvedBudget: number
  budgetCurrency: string
  advancedBalance?: number // New field for advanced balance
  advancedBalanceCurrency?: string // New field for advanced balance currency
  createdBy: string
  isActive: boolean
  isArchived: boolean
  isDeleted: boolean // New field for soft deletion
  createdAt: string
  colorTag: string // Hex color for mission identification
  missionCode?: string // New field for unique mission code
}

export interface Expense {
  id: string
  userId: string
  missionId: string
  date: string
  currency: string
  amount: number
  amountUSD: number
  description: string
  receiptImage?: string
  receiptName?: string
  receiptNumber?: string // New field for consecutive receipt number
  createdAt: string
  updatedAt: string
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
}

export interface ExpenseFilters {
  dateFrom?: string
  dateTo?: string
  mission: string
  currency: string
  user: string
}
