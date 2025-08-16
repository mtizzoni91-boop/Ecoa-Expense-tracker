"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Camera, Save, Upload } from "lucide-react"
import { format, isAfter } from "date-fns"
import { cn } from "@/lib/utils"
import type { Expense, Mission, User } from "@/lib/types"
import { CurrencyService } from "@/lib/currency"
import { getCountryCurrency } from "@/lib/countries"

interface ExpenseFormProps {
  expense?: Expense
  missions: Mission[]
  user: User
  preselectedMissionId?: string
  onSave: (expense: Omit<Expense, "id" | "createdAt" | "updatedAt" | "receiptNumber">) => void // receiptNumber will be generated
  onCancel: () => void
}

export function ExpenseForm({ expense, missions, user, preselectedMissionId, onSave, onCancel }: ExpenseFormProps) {
  const [missionId, setMissionId] = useState(expense?.missionId || preselectedMissionId || "general")
  const [date, setDate] = useState<Date>(expense?.date ? new Date(expense.date) : new Date())
  const [currency, setCurrency] = useState(expense?.currency || user.lastCurrency || "USD")
  const [amount, setAmount] = useState(expense?.amount?.toString() || "")
  const [description, setDescription] = useState(expense?.description || "")
  const [receiptImage, setReceiptImage] = useState(expense?.receiptImage || "")
  const [receiptName, setReceiptName] = useState(expense?.receiptName || "")
  const [isDateOpen, setIsDateOpen] = useState(false)
  const [isCapturing, setIsCapturing] = useState(false)
  const [errors, setErrors] = useState<Record<string, boolean>>({}) // State for highlighting errors

  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const currencyService = CurrencyService.getInstance()
  const currencies = currencyService.getCurrencies()
  const activeMissions = missions.filter((m) => m.isActive && !m.isArchived)

  // Get available currencies based on selected mission
  const getAvailableCurrencies = () => {
    const baseCurrencies = [currencies.find((c) => c.code === "USD")!]

    if (missionId && missionId !== "general") {
      const selectedMission = missions.find((m) => m.id === missionId)
      if (selectedMission) {
        const countryCurrency = getCountryCurrency(selectedMission.country)
        const missionCurrency = currencies.find((c) => c.code === countryCurrency)
        if (missionCurrency && missionCurrency.code !== "USD") {
          baseCurrencies.push(missionCurrency)
        }
      }
    }

    return baseCurrencies
  }

  const availableCurrencies = getAvailableCurrencies()

  // Update currency when mission changes
  const handleMissionChange = (newMissionId: string) => {
    setMissionId(newMissionId)
    if (newMissionId !== "general") {
      const selectedMission = missions.find((m) => m.id === newMissionId)
      if (selectedMission) {
        const countryCurrency = getCountryCurrency(selectedMission.country)
        if (currencies.find((c) => c.code === countryCurrency)) {
          setCurrency(countryCurrency)
        }
      }
    }
  }

  const startCamera = async () => {
    try {
      setIsCapturing(true)
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }, // Use back camera on mobile
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play()
      }
    } catch (error) {
      console.error("Error accessing camera:", error)
      alert("Unable to access camera. Please use file upload instead.")
      setIsCapturing(false)
    }
  }

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current
      const canvas = canvasRef.current
      const context = canvas.getContext("2d")

      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      if (context) {
        context.drawImage(video, 0, 0)
        const imageData = canvas.toDataURL("image/jpeg", 0.8)
        setReceiptImage(imageData)
        // Receipt name will be set to receipt number later in handleSaveExpense
        setReceiptName(`temp-receipt-${Date.now()}.jpg`) // Temporary name

        // Stop camera
        const stream = video.srcObject as MediaStream
        stream?.getTracks().forEach((track) => track.stop())
        setIsCapturing(false)
      }
    }
  }

  const stopCamera = () => {
    if (videoRef.current) {
      const stream = videoRef.current.srcObject as MediaStream
      stream?.getTracks().forEach((track) => track.stop())
    }
    setIsCapturing(false)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        setReceiptImage(event.target?.result as string)
        setReceiptName(file.name) // Keep original file name for now
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const newErrors: Record<string, boolean> = {}
    if (!missionId) newErrors.missionId = true
    if (!amount || Number.parseFloat(amount) <= 0) newErrors.amount = true
    if (!description) newErrors.description = true
    if (!date) newErrors.date = true

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      alert("Please fill in all required fields correctly.")
      return
    }

    const amountNum = Number.parseFloat(amount)
    const amountUSD = currencyService.convertToUSD(amountNum, currency)

    onSave({
      userId: user.id,
      missionId,
      date: format(date, "yyyy-MM-dd"),
      currency,
      amount: amountNum,
      amountUSD,
      description,
      receiptImage: receiptImage || undefined,
      receiptName: receiptName || undefined, // This will be updated with receipt number in app/page.tsx
    })
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{expense ? "Edit Expense" : "Add New Expense"}</CardTitle>
        <CardDescription>{expense ? "Update expense details" : "Record a new mission expense"}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="mission">Mission *</Label>
            <Select value={missionId} onValueChange={handleMissionChange} required>
              <SelectTrigger className={cn(errors.missionId && "border-yellow-500 ring-yellow-500")}>
                <SelectValue placeholder="Select mission" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="general">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-gray-400" />
                    <span>General</span>
                  </div>
                </SelectItem>
                {activeMissions.map((mission) => (
                  <SelectItem key={mission.id} value={mission.id}>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: mission.colorTag }} />
                      <span>
                        {mission.name} ({mission.country})
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Date *</Label>
              <Popover open={isDateOpen} onOpenChange={setIsDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      errors.date && "border-yellow-500 ring-yellow-500",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(date, "PPP")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(newDate) => {
                      if (newDate) {
                        setDate(newDate)
                        setIsDateOpen(false)
                        setErrors((prev) => ({ ...prev, date: false }))
                      }
                    }}
                    disabled={(date) => isAfter(date, new Date())} // Disable future dates
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableCurrencies.map((curr) => (
                    <SelectItem key={curr.code} value={curr.code}>
                      {curr.symbol} {curr.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount *</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value)
                setErrors((prev) => ({ ...prev, amount: false }))
              }}
              inputMode="decimal"
              required
              className={cn(errors.amount && "border-yellow-500 ring-yellow-500")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              placeholder="Enter expense description..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value)
                setErrors((prev) => ({ ...prev, description: false }))
              }}
              rows={3}
              required
              className={cn(errors.description && "border-yellow-500 ring-yellow-500")}
            />
          </div>

          <div className="space-y-2">
            <Label>Receipt Photo (Optional)</Label>

            {!isCapturing && !receiptImage && (
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={startCamera} className="flex-1 bg-transparent">
                  <Camera className="mr-2 h-4 w-4" />
                  Take Photo
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload File
                </Button>
              </div>
            )}

            {isCapturing && (
              <div className="space-y-2">
                <video ref={videoRef} className="w-full max-w-sm mx-auto rounded-lg" autoPlay playsInline />
                <div className="flex gap-2 justify-center">
                  <Button type="button" onClick={capturePhoto}>
                    Capture
                  </Button>
                  <Button type="button" variant="outline" onClick={stopCamera}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {receiptImage && (
              <div className="space-y-2">
                <img
                  src={receiptImage || "/placeholder.svg"}
                  alt="Receipt"
                  className="w-full max-w-sm mx-auto rounded-lg border"
                />
                <div className="flex gap-2 justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setReceiptImage("")
                      setReceiptName("")
                    }}
                  >
                    Remove Photo
                  </Button>
                </div>
              </div>
            )}

            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              <Save className="mr-2 h-4 w-4" />
              {expense ? "Update Expense" : "Save Expense"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
