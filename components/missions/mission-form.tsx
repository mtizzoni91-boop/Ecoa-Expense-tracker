"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Save, Palette } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import type { Mission } from "@/lib/types"
import { CurrencyService } from "@/lib/currency"
import { countries } from "@/lib/countries"

interface MissionFormProps {
  mission?: Mission
  onSave: (mission: Omit<Mission, "id" | "createdAt" | "missionCode">) => void // missionCode will be generated
  onCancel: () => void
}

const colorOptions = [
  "#ef4444", // red
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#06b6d4", // cyan
  "#3b82f6", // blue
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#64748b", // slate
  "#dc2626", // red-600
  "#ea580c", // orange-600
  "#ca8a04", // yellow-600
]

export function MissionForm({ mission, onSave, onCancel }: MissionFormProps) {
  const [name, setName] = useState(mission?.name || "")
  const [country, setCountry] = useState(mission?.country || "")
  const [startDate, setStartDate] = useState<Date | undefined>(
    mission?.startDate ? new Date(mission.startDate) : undefined,
  )
  const [endDate, setEndDate] = useState<Date | undefined>(mission?.endDate ? new Date(mission.endDate) : undefined)
  const [approvedBudget, setApprovedBudget] = useState(mission?.approvedBudget?.toString() || "")
  const [budgetCurrency, setBudgetCurrency] = useState(mission?.budgetCurrency || "USD")
  const [advancedBalance, setAdvancedBalance] = useState(mission?.advancedBalance?.toString() || "") // New state
  const [advancedBalanceCurrency, setAdvancedBalanceCurrency] = useState(mission?.advancedBalanceCurrency || "USD") // New state
  const [colorTag, setColorTag] = useState(mission?.colorTag || colorOptions[0])
  const [isStartDateOpen, setIsStartDateOpen] = useState(false)
  const [isEndDateOpen, setIsEndDateOpen] = useState(false)

  const currencyService = CurrencyService.getInstance()
  const currencies = currencyService.getCurrencies()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!name || !country || !startDate || !endDate || !approvedBudget) {
      alert("Please fill in all required fields")
      return
    }

    onSave({
      name,
      country,
      startDate: format(startDate, "yyyy-MM-dd"),
      endDate: format(endDate, "yyyy-MM-dd"),
      approvedBudget: Number.parseFloat(approvedBudget),
      budgetCurrency,
      advancedBalance: advancedBalance ? Number.parseFloat(advancedBalance) : undefined, // Include advanced balance
      advancedBalanceCurrency: advancedBalance ? advancedBalanceCurrency : undefined, // Include advanced balance currency
      colorTag,
      createdBy: "current-user", // This would be the actual user ID
      isActive: true,
      isArchived: false,
    })
  }

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{mission ? "Edit Mission" : "Create New Mission"}</CardTitle>
        <CardDescription>
          {mission ? "Update mission details" : "Set up a new mission with budget tracking"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Mission Name *</Label>
              <Input
                id="name"
                placeholder="Enter mission name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="country">Country *</Label>
              <Select value={country} onValueChange={setCountry} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((c) => (
                    <SelectItem key={c.name} value={c.name}>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{c.flag}</span>
                        <span>{c.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date *</Label>
              <Popover open={isStartDateOpen} onOpenChange={setIsStartDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !startDate && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(startDate, "PPP") : <span>Pick start date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={(date) => {
                      setStartDate(date)
                      setIsStartDateOpen(false)
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>End Date *</Label>
              <Popover open={isEndDateOpen} onOpenChange={setIsEndDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !endDate && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {endDate ? format(endDate, "PPP") : <span>Pick end date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={(date) => {
                      setEndDate(date)
                      setIsEndDateOpen(false)
                    }}
                    initialFocus
                    disabled={(date) => (startDate ? date < startDate : false)}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="budget">Approved Budget *</Label>
              <Input
                id="budget"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={approvedBudget}
                onChange={(e) => setApprovedBudget(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="budgetCurrency">Budget Currency</Label>
              <Select value={budgetCurrency} onValueChange={setBudgetCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {currencies.map((curr) => (
                    <SelectItem key={curr.code} value={curr.code}>
                      {curr.symbol} {curr.code} - {curr.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* New: Advanced Balance */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="advancedBalance">Advanced Balance (Optional)</Label>
              <Input
                id="advancedBalance"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={advancedBalance}
                onChange={(e) => setAdvancedBalance(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="advancedBalanceCurrency">Advanced Balance Currency</Label>
              <Select value={advancedBalanceCurrency} onValueChange={setAdvancedBalanceCurrency}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {currencies.map((curr) => (
                    <SelectItem key={curr.code} value={curr.code}>
                      {curr.symbol} {curr.code} - {curr.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Palette className="h-4 w-4" />
              Mission Color Tag
            </Label>
            <div className="flex flex-wrap gap-2">
              {colorOptions.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={cn(
                    "w-8 h-8 rounded-full border-2 transition-all",
                    colorTag === color ? "border-gray-900 scale-110" : "border-gray-300 hover:scale-105",
                  )}
                  style={{ backgroundColor: color }}
                  onClick={() => setColorTag(color)}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1">
              <Save className="mr-2 h-4 w-4" />
              {mission ? "Update Mission" : "Create Mission"}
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
