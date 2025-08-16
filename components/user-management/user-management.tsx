"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Trash2, Shield, Eye, LockIcon as LockReset } from "lucide-react" // Added LockReset icon
import type { User } from "@/lib/types"
import { authServiceInstance } from "@/lib/auth"

interface UserManagementProps {
  currentUser: User
}

export function UserManagement({ currentUser }: UserManagementProps) {
  const authService = authServiceInstance
  const [users, setUsers] = useState<User[]>([]) // Initialize as empty, will load from AuthService
  const [isAddUserOpen, setIsAddUserOpen] = useState(false)
  const [newUser, setNewUser] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user" as User["role"],
  })
  const [addUserError, setAddUserError] = useState("")

  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false)
  const [resettingUser, setResettingUser] = useState<User | null>(null)
  const [newPassword, setNewPassword] = useState("")
  const [confirmNewPassword, setConfirmNewPassword] = useState("")
  const [resetPasswordError, setResetPasswordError] = useState("")

  useEffect(() => {
    // Load users from AuthService on component mount
    setUsers(authService.getAllUsers())

    // Subscribe to auth state changes to update user list if a user is added/deleted/updated
    const unsubscribe = authService.subscribe((state) => {
      setUsers(authService.getAllUsers())
    })

    return () => unsubscribe()
  }, [authService]) // Depend on authService instance

  const getRoleIcon = (role: User["role"]) => {
    switch (role) {
      case "manager":
        return <Shield className="h-4 w-4 text-red-600" />
      case "observer":
        return <Eye className="h-4 w-4 text-blue-600" />
      case "user":
        return <Eye className="h-4 w-4 text-green-600" />
      default:
        return null // Fallback
    }
  }

  const getRoleBadge = (role: User["role"]) => {
    const colors = {
      manager: "bg-red-100 text-red-800",
      observer: "bg-blue-100 text-blue-800",
      user: "bg-green-100 text-green-800",
    }
    return <Badge className={colors[role]}>{role.charAt(0).toUpperCase() + role.slice(1)}</Badge>
  }

  const handleAddUser = async () => {
    setAddUserError("")
    if (!newUser.firstName || !newUser.lastName || !newUser.email || !newUser.password || !newUser.confirmPassword) {
      setAddUserError("Please fill in all required fields.")
      return
    }
    if (newUser.password !== newUser.confirmPassword) {
      setAddUserError("Passwords do not match.")
      return
    }
    if (newUser.password.length < 6) {
      setAddUserError("Password must be at least 6 characters long.")
      return
    }

    const result = await authService.signUp(
      newUser.firstName,
      newUser.lastName,
      newUser.email,
      newUser.password,
      newUser.confirmPassword,
      undefined, // jobTitle (optional)
      undefined, // mpesaNumber (optional)
      newUser.role,
    )

    if (result.success) {
      setNewUser({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        confirmPassword: "",
        role: "user",
      })
      setIsAddUserOpen(false)
    } else {
      setAddUserError(result.message)
    }
  }

  const handleUpdateUserRole = (userId: string, newRole: User["role"]) => {
    const userToUpdate = users.find((user) => user.id === userId)
    if (userToUpdate) {
      authService.updateUser({ ...userToUpdate, role: newRole })
    }
  }

  const handleToggleVerification = (userId: string) => {
    const userToUpdate = users.find((user) => user.id === userId)
    if (userToUpdate) {
      authService.updateUser({ ...userToUpdate, isVerified: !userToUpdate.isVerified })
    }
  }

  const handleDeleteUser = (userId: string) => {
    if (userId === currentUser.id) {
      alert("You cannot delete your own account")
      return
    }
    if (confirm("Are you sure you want to delete this user?")) {
      authService.deleteUser(userId)
    }
  }

  const handleOpenResetPassword = (user: User) => {
    setResettingUser(user)
    setNewPassword("")
    setConfirmNewPassword("")
    setResetPasswordError("")
    setIsResetPasswordOpen(true)
  }

  const handleResetPassword = () => {
    setResetPasswordError("")
    if (!resettingUser) return

    if (!newPassword || !confirmNewPassword) {
      setResetPasswordError("Please enter and confirm the new password.")
      return
    }
    if (newPassword !== confirmNewPassword) {
      setResetPasswordError("New passwords do not match.")
      return
    }
    if (newPassword.length < 6) {
      setResetPasswordError("New password must be at least 6 characters long.")
      return
    }

    const result = authService.resetUserPassword(resettingUser.id, newPassword)
    if (result.success) {
      setIsResetPasswordOpen(false)
      setResettingUser(null)
      alert("Password reset successfully!")
    } else {
      setResetPasswordError(result.message)
    }
  }

  const canManageUser = (user: User) => {
    if (currentUser.role === "manager") return true
    if (currentUser.role === "observer" && user.role === "user") return true
    return false
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">User Management</h2>
          <p className="text-muted-foreground">Manage user accounts and permissions</p>
        </div>
        {currentUser.role === "manager" && (
          <Dialog open={isAddUserOpen} onOpenChange={setIsAddUserOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add User
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New User</DialogTitle>
                <DialogDescription>Create a new user account with specified permissions</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="add-firstName">First Name</Label>
                    <Input
                      id="add-firstName"
                      value={newUser.firstName}
                      onChange={(e) => setNewUser({ ...newUser, firstName: e.target.value })}
                      placeholder="First Name"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="add-lastName">Last Name</Label>
                    <Input
                      id="add-lastName"
                      value={newUser.lastName}
                      onChange={(e) => setNewUser({ ...newUser, lastName: e.target.value })}
                      placeholder="Last Name"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-email">Email</Label>
                  <Input
                    id="add-email"
                    type="email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    placeholder="Enter email address"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-password">Password</Label>
                  <Input
                    id="add-password"
                    type="password"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    placeholder="Set password"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-confirmPassword">Confirm Password</Label>
                  <Input
                    id="add-confirmPassword"
                    type="password"
                    value={newUser.confirmPassword}
                    onChange={(e) => setNewUser({ ...newUser, confirmPassword: e.target.value })}
                    placeholder="Confirm password"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="add-role">Role</Label>
                  <Select
                    value={newUser.role}
                    onValueChange={(value: User["role"]) => setNewUser({ ...newUser, role: value })}
                  >
                    <SelectTrigger id="add-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="user">User</SelectItem>
                      <SelectItem value="observer">Observer</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {addUserError && <div className="text-sm text-red-600">{addUserError}</div>}
                <div className="flex gap-2 pt-4">
                  <Button onClick={handleAddUser} className="flex-1">
                    Add User
                  </Button>
                  <Button variant="outline" onClick={() => setIsAddUserOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* User Statistics */}
      <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-red-600" />
              <div>
                <p className="text-2xl font-bold">{users.filter((u) => u.role === "manager").length}</p>
                <p className="text-sm text-muted-foreground">Managers</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-2xl font-bold">{users.filter((u) => u.role === "observer").length}</p>
                <p className="text-sm text-muted-foreground">Observers</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{users.filter((u) => u.role === "user").length}</p>
                <p className="text-sm text-muted-foreground">Users</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-2xl font-bold">{users.filter((u) => u.isVerified).length}</p>
                <p className="text-sm text-muted-foreground">Verified</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>Manage user accounts, roles, and permissions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="min-w-[900px] sm:min-w-0">
              <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Last Currency</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getRoleIcon(user.role)}
                        <span className="font-medium">
                          {user.firstName} {user.lastName}
                        </span>
                        {user.id === currentUser.id && <Badge variant="outline">You</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>{getRoleBadge(user.role)}</TableCell>
                    <TableCell>
                      {user.isVerified ? (
                        <Badge className="bg-green-100 text-green-800">
                          <Eye className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      ) : (
                        <Badge variant="secondary">
                          <Eye className="h-3 w-3 mr-1" />
                          Pending
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>{new Date(user.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell>{user.lastCurrency || "N/A"}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {canManageUser(user) && (
                          <>
                            <Select value={user.role} onValueChange={(value) => handleUpdateUserRole(user.id, value)}>
                              <SelectTrigger className="w-24 h-8">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="user">User</SelectItem>
                                <SelectItem value="observer">Observer</SelectItem>
                                {currentUser.role === "manager" && <SelectItem value="manager">Manager</SelectItem>}
                              </SelectContent>
                            </Select>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleToggleVerification(user.id)}
                              className="h-8 w-8"
                            >
                              {user.isVerified ? <Eye className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                            {currentUser.role === "manager" && ( // Only managers can reset passwords
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleOpenResetPassword(user)}
                                className="h-8 w-8"
                              >
                                <LockReset className="h-4 w-4" />
                              </Button>
                            )}
                            {currentUser.role === "manager" && user.id !== currentUser.id && (
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteUser(user.id)}
                                className="h-8 w-8 text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Reset Password Dialog */}
      <Dialog open={isResetPasswordOpen} onOpenChange={setIsResetPasswordOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Reset Password for {resettingUser?.firstName} {resettingUser?.lastName}
            </DialogTitle>
            <DialogDescription>Set a new password for this user.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-new-password">Confirm New Password</Label>
              <Input
                id="confirm-new-password"
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Confirm new password"
                required
              />
            </div>
            {resetPasswordError && <div className="text-sm text-red-600">{resetPasswordError}</div>}
            <div className="flex gap-2 pt-4">
              <Button onClick={handleResetPassword} className="flex-1">
                Reset Password
              </Button>
              <Button variant="outline" onClick={() => setIsResetPasswordOpen(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Role Permissions Info */}
      <Card>
        <CardHeader>
          <CardTitle>Role Permissions</CardTitle>
          <CardDescription>Understanding different user roles and their capabilities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-red-600" />
                <span className="font-medium">Manager</span>
              </div>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Full system access</li>
                <li>• Create/edit/archive missions</li>
                <li>• Manage all users (including passwords)</li>
                <li>• View all expenses</li>
                <li>• Export data</li>
                <li>• System administration</li>
              </ul>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-blue-600" />
                <span className="font-medium">Observer</span>
              </div>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• View all missions</li>
                <li>• View all expenses</li>
                <li>• Create/edit missions</li>
                <li>• Manage regular users (no password control)</li>
                <li>• Export data</li>
                <li>• No user deletion</li>
              </ul>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-green-600" />
                <span className="font-medium">User</span>
              </div>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Create expenses</li>
                <li>• View own expenses</li>
                <li>• View assigned missions</li>
                <li>• Archive completed missions</li>
                <li>• Upload receipts</li>
                <li>• Basic reporting</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
