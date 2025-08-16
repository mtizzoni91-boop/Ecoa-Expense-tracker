"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { authServiceInstance } from "@/lib/auth"
import { Loader2, UserIcon, Mail, Briefcase, Smartphone, Banknote, Save, ArrowLeft } from "lucide-react"
import type { User } from "@/lib/types"

interface UserSettingsProps {
  currentUser: User
  onBack: () => void
}

export function UserSettings({ currentUser, onBack }: UserSettingsProps) {
  const authService = authServiceInstance
  const [firstName, setFirstName] = useState(currentUser.firstName || "")
  const [lastName, setLastName] = useState(currentUser.lastName || "")
  const [email, setEmail] = useState(currentUser.email || "")
  const [jobTitle, setJobTitle] = useState(currentUser.jobTitle || "")
  const [mpesaNumber, setMpesaNumber] = useState(currentUser.mpesaNumber || "")
  const [bankName, setBankName] = useState(currentUser.bankDetails?.bankName || "")
  const [accountName, setAccountName] = useState(currentUser.bankDetails?.accountName || "")
  const [accountNumber, setAccountNumber] = useState(currentUser.bankDetails?.accountNumber || "")
  const [bankCode, setBankCode] = useState(currentUser.bankDetails?.bankCode || "")
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState({ type: "", text: "" })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setMessage({ type: "", text: "" })

    const updatedUser: User = {
      ...currentUser,
      firstName,
      lastName,
      email, // Email is generally not editable, but included for completeness
      jobTitle,
      mpesaNumber,
      bankDetails:
        bankName && accountName && accountNumber ? { bankName, accountName, accountNumber, bankCode } : undefined,
    }

    try {
      // In a real app, this would be an API call to update user profile
      // For mock, we directly update AuthService
      authService.updateUser(updatedUser)
      setMessage({ type: "success", text: "Profile updated successfully!" })
      // Automatically go back after a successful save
      onBack()
    } catch (error) {
      console.error("Failed to update profile:", error)
      setMessage({ type: "error", text: "Failed to update profile. Please try again." })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">User Settings</h1>
          <p className="text-muted-foreground">Manage your personal and payment details</p>
        </div>
      </div>

      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle>Personal Details</CardTitle>
          <CardDescription>Update your name, job title, and contact information.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="firstName"
                    type="text"
                    placeholder="Your first name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="lastName"
                    type="text"
                    placeholder="Your last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  className="pl-10 bg-gray-100 cursor-not-allowed"
                  disabled // Email is typically not editable
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="jobTitle">Job Title</Label>
              <div className="relative">
                <Briefcase className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="jobTitle"
                  type="text"
                  placeholder="Your job title"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="mpesaNumber">Mpesa Number</Label>
              <div className="relative">
                <Smartphone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="mpesaNumber"
                  type="tel"
                  placeholder="e.g., 254712345678"
                  value={mpesaNumber}
                  onChange={(e) => setMpesaNumber(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <CardHeader className="px-0 pt-6 pb-3">
              <CardTitle>Bank Details</CardTitle>
              <CardDescription>Add or update your bank account for reimbursements.</CardDescription>
            </CardHeader>
            <div className="space-y-2">
              <Label htmlFor="bankName">Bank Name</Label>
              <div className="relative">
                <Banknote className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="bankName"
                  type="text"
                  placeholder="e.g., Equity Bank"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="accountName">Account Name</Label>
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="accountName"
                  type="text"
                  placeholder="e.g., John Doe"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="accountNumber">Account Number</Label>
              <div className="relative">
                <Input
                  id="accountNumber"
                  type="text"
                  placeholder="e.g., 1234567890"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="pl-3"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="bankCode">Bank Code (SWIFT/BIC, Optional)</Label>
              <div className="relative">
                <Input
                  id="bankCode"
                  type="text"
                  placeholder="e.g., EQBLKENA"
                  value={bankCode}
                  onChange={(e) => setBankCode(e.target.value)}
                  className="pl-3"
                />
              </div>
            </div>

            {message.text && (
              <div
                className={`text-sm p-3 rounded-md ${
                  message.type === "success" ? "text-green-600 bg-green-50" : "text-red-600 bg-red-50"
                }`}
              >
                {message.text}
              </div>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
