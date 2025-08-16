"use client"

import type { User, AuthState } from "./types"

class AuthService {
  private static instance: AuthService
  private users: User[] = []
  private currentUser: User | null = null
  private isAuthenticated = false
  private isLoading = true // Initial loading state
  private listeners: ((state: AuthState) => void)[] = []

  private constructor() {
    // Mock users
    this.users = [
      {
        id: "1",
        firstName: "Alice",
        lastName: "Smith",
        email: "alice@example.com",
        role: "user",
        isVerified: true,
        createdAt: new Date().toISOString(),
        password: "password123", // Mock password
      },
      {
        id: "2",
        firstName: "Bob",
        lastName: "Johnson",
        email: "bob@example.com",
        role: "observer",
        isVerified: true,
        createdAt: new Date().toISOString(),
        password: "password123", // Mock password
      },
      {
        id: "3",
        firstName: "Maria",
        lastName: "Tizzoni",
        email: "m.tizzoni91@gmail.com",
        role: "manager",
        isVerified: true,
        createdAt: new Date().toISOString(),
        jobTitle: "Project Manager",
        mpesaNumber: "+254712345678",
        bankDetails: {
          bankName: "Equity Bank",
          accountName: "Maria Tizzoni",
          accountNumber: "1234567890",
          bankCode: "EQTYKENA",
        },
        password: "adminpassword", // Mock password for manager
      },
    ]
  }

  public static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService()
    }
    return AuthService.instance
  }

  public init(): void {
    if (typeof window !== "undefined") {
      const storedUser = localStorage.getItem("currentUser")
      if (storedUser) {
        this.currentUser = JSON.parse(storedUser)
        this.isAuthenticated = true
      }
    }
    this.isLoading = false // Set loading to false after attempting to load user
    this.notifyListeners()
  }

  public subscribe(listener: (state: AuthState) => void): () => void {
    this.listeners.push(listener)
    listener(this.getAuthState()) // Immediately notify with current state
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener)
    }
  }

  private notifyListeners(): void {
    const currentState = this.getAuthState()
    this.listeners.forEach((listener) => listener(currentState))
  }

  public getAuthState(): AuthState {
    return {
      user: this.currentUser,
      isAuthenticated: this.isAuthenticated,
      isLoading: this.isLoading,
    }
  }

  public getCurrentUser(): User | null {
    return this.currentUser
  }

  public getAllUsers(): User[] {
    return this.users
  }

  public signIn(email: string, password: string): { success: boolean; message: string; redirectToDashboard?: boolean } {
    const user = this.users.find((u) => u.email === email && u.password === password)
    if (user) {
      this.currentUser = user
      this.isAuthenticated = true
      if (typeof window !== "undefined") {
        localStorage.setItem("currentUser", JSON.stringify(user))
      }
      this.notifyListeners()
      return { success: true, message: "Signed in successfully!", redirectToDashboard: true }
    }
    return { success: false, message: "Invalid email or password." }
  }

  public signUp(
    firstName: string,
    lastName: string,
    email: string,
    password: string,
    confirmPassword: string,
    jobTitle?: string,
    mpesaNumber?: string,
    role: User["role"] = "user", // Default role is 'user'
  ): { success: boolean; message: string; redirectToDashboard?: boolean } {
    if (this.users.some((u) => u.email === email)) {
      return { success: false, message: "User with this email already exists." }
    }
    if (password !== confirmPassword) {
      return { success: false, message: "Passwords do not match." }
    }
    if (password.length < 6) {
      return { success: false, message: "Password must be at least 6 characters long." }
    }

    const newUser: User = {
      id: Date.now().toString(), // Simple unique ID
      firstName,
      lastName,
      email,
      password, // Storing plain text for mock purposes. In production, this would be hashed.
      role,
      isVerified: true, // Mock as verified
      createdAt: new Date().toISOString(),
      jobTitle,
      mpesaNumber,
    }
    this.users.push(newUser)
    // If a manager creates a user, they don't automatically sign in as that user.
    // If a user signs up themselves, they are signed in.
    if (this.currentUser?.role === "manager") {
      this.notifyListeners() // Notify to update user list in UserManagement
      return { success: true, message: "User account created successfully! (Email verification simulated)" }
    } else {
      this.currentUser = newUser
      this.isAuthenticated = true
      if (typeof window !== "undefined") {
        localStorage.setItem("currentUser", JSON.stringify(newUser))
      }
      this.notifyListeners()
      return {
        success: true,
        message: "Account created successfully! (Email verification simulated)",
        redirectToDashboard: true,
      }
    }
  }

  public autoLogin(userId: string): void {
    const user = this.users.find((u) => u.id === userId)
    if (user) {
      this.currentUser = user
      this.isAuthenticated = true
      if (typeof window !== "undefined") {
        localStorage.setItem("currentUser", JSON.stringify(user))
      }
      this.notifyListeners()
    }
  }

  public signOut(): void {
    this.currentUser = null
    this.isAuthenticated = false
    if (typeof window !== "undefined") {
      localStorage.removeItem("currentUser")
    }
    this.notifyListeners()
  }

  public updateUser(updatedUser: User): void {
    this.users = this.users.map((u) => (u.id === updatedUser.id ? updatedUser : u))
    if (this.currentUser?.id === updatedUser.id) {
      this.currentUser = updatedUser
      if (typeof window !== "undefined") {
        localStorage.setItem("currentUser", JSON.stringify(updatedUser))
      }
    }
    this.notifyListeners()
  }

  public resetUserPassword(userId: string, newPassword: string): { success: boolean; message: string } {
    const userIndex = this.users.findIndex((u) => u.id === userId)
    if (userIndex === -1) {
      return { success: false, message: "User not found." }
    }
    if (newPassword.length < 6) {
      return { success: false, message: "New password must be at least 6 characters long." }
    }

    this.users[userIndex].password = newPassword // Update mock password
    this.updateUser(this.users[userIndex]) // Trigger update and notify listeners
    return { success: true, message: "Password reset successfully!" }
  }

  public deleteUser(userId: string): void {
    this.users = this.users.filter((u) => u.id !== userId)
    if (this.currentUser?.id === userId) {
      this.signOut() // Sign out if the current user is deleted
    }
    this.notifyListeners()
  }
}

// Export the singleton instance directly
export const authServiceInstance = AuthService.getInstance()
