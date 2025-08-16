"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon, Filter, X } from "lucide-react"
import { format } from "date-fns"
import { cn } from "@/lib/utils"
import type { ExpenseFilters, Mission } from "@/lib/types"
import { CurrencyService } from "@/lib/currency"

interface ExpenseFiltersProps {
  filters: ExpenseFilters
  missions: Mission[]
  onFiltersChange: (filters: ExpenseFilters) => void
  showUserFilter?: boolean
  compact?: boolean
}

export function ExpenseFiltersComponent({
  filters,
  missions,
  onFiltersChange,
  showUserFilter = false,
  compact = false,
}: ExpenseFiltersProps) {
  const [isFromDateOpen, setIsFromDateOpen] = useState(false)
  const [isToDateOpen, setIsToDateOpen] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)

  const currencyService = CurrencyService.getInstance()
  const currencies = currencyService.getCurrencies()

  const handleFilterChange = (key: keyof ExpenseFilters, value: string) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const handleDateChange = (key: "dateFrom" | "dateTo", date: Date | undefined) => {
    onFiltersChange({
      ...filters,
      [key]: date ? format(date, "yyyy-MM-dd") : undefined,
    })
  }

  const clearFilters = () => {
    onFiltersChange({
      dateFrom: undefined,
      dateTo: undefined,
      mission: "all",
      currency: "all",
      user: "all",
    })
  }

  const hasActiveFilters =
    filters.dateFrom ||
    filters.dateTo ||
    filters.mission !== "all" ||
    filters.currency !== "all" ||
    filters.user !== "all"

  // Compact mode - show as icon button
  if (compact) {
    return (
      <div className="relative">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setIsExpanded(!isExpanded)}
          className={hasActiveFilters ? "text-primary" : ""}
        >
          <Filter className="h-4 w-4" />
        </Button>

        {isExpanded && (
          <Card className="absolute right-0 top-10 z-50 w-80 sm:w-96 shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Filter className="h-4 w-4" />
                  Advanced Filters
                </CardTitle>
                <div className="flex items-center gap-2">
                  {hasActiveFilters && (
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                      <X className="h-4 w-4 mr-1" />
                      Clear
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => setIsExpanded(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Date Range */}
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label>From Date</Label>
                  <Popover open={isFromDateOpen} onOpenChange={setIsFromDateOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !filters.dateFrom && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {filters.dateFrom ? format(new Date(filters.dateFrom), "PPP") : <span>Pick start date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={filters.dateFrom ? new Date(filters.dateFrom) : undefined}
                        onSelect={(date) => {
                          handleDateChange("dateFrom", date)
                          setIsFromDateOpen(false)
                        }}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div className="space-y-2">
                  <Label>To Date</Label>
                  <Popover open={isToDateOpen} onOpenChange={setIsToDateOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !filters.dateTo && "text-muted-foreground",
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {filters.dateTo ? format(new Date(filters.dateTo), "PPP") : <span>Pick end date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={filters.dateTo ? new Date(filters.dateTo) : undefined}
                        onSelect={(date) => {
                          handleDateChange("dateTo", date)
                          setIsToDateOpen(false)
                        }}
                        initialFocus
                        disabled={(date) => (filters.dateFrom ? date < new Date(filters.dateFrom) : false)}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              {/* Mission and Currency */}
              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <Label>Mission</Label>
                  <Select value={filters.mission} onValueChange={(value) => handleFilterChange("mission", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Missions</SelectItem>
                      <SelectItem value="general">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-gray-400" />
                          <span>General</span>
                        </div>
                      </SelectItem>
                      {missions
                        .filter((m) => !m.isArchived)
                        .map((mission) => (
                          <SelectItem key={mission.id} value={mission.id}>
                            <div className="flex items-center gap-2">
                              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: mission.colorTag }} />
                              <span>{mission.name}</span>
                            </div>
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Currency</Label>
                  <Select value={filters.currency} onValueChange={(value) => handleFilterChange("currency", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Currencies</SelectItem>
                      {currencies.map((curr) => (
                        <SelectItem key={curr.code} value={curr.code}>
                          {curr.symbol} {curr.code}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* User Filter (Admin only) */}
              {showUserFilter && (
                <div className="space-y-2">
                  <Label>User</Label>
                  <Select value={filters.user} onValueChange={(value) => handleFilterChange("user", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="1">Manager</SelectItem>
                      <SelectItem value="2">Observer</SelectItem>
                      <SelectItem value="3">User1</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  // Original full card mode (kept for backward compatibility)
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="h-4 w-4" />
            Advanced Filters
          </CardTitle>
          <div className="flex items-center gap-2">
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={() => setIsExpanded(!isExpanded)}>
              {isExpanded ? "Collapse" : "Expand"}
            </Button>
          </div>
        </div>
      </CardHeader>
      {isExpanded && (
        <CardContent className="space-y-4">
          {/* Same content as compact mode but in full card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>From Date</Label>
              <Popover open={isFromDateOpen} onOpenChange={setIsFromDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !filters.dateFrom && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.dateFrom ? format(new Date(filters.dateFrom), "PPP") : <span>Pick start date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={filters.dateFrom ? new Date(filters.dateFrom) : undefined}
                    onSelect={(date) => {
                      handleDateChange("dateFrom", date)
                      setIsFromDateOpen(false)
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>To Date</Label>
              <Popover open={isToDateOpen} onOpenChange={setIsToDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !filters.dateTo && "text-muted-foreground",
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {filters.dateTo ? format(new Date(filters.dateTo), "PPP") : <span>Pick end date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={filters.dateTo ? new Date(filters.dateTo) : undefined}
                    onSelect={(date) => {
                      handleDateChange("dateTo", date)
                      setIsToDateOpen(false)
                    }}
                    initialFocus
                    disabled={(date) => (filters.dateFrom ? date < new Date(filters.dateFrom) : false)}
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Mission</Label>
              <Select value={filters.mission} onValueChange={(value) => handleFilterChange("mission", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Missions</SelectItem>
                  <SelectItem value="general">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-gray-400" />
                      <span>General</span>
                    </div>
                  </SelectItem>
                  {missions
                    .filter((m) => !m.isArchived)
                    .map((mission) => (
                      <SelectItem key={mission.id} value={mission.id}>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: mission.colorTag }} />
                          <span>{mission.name}</span>
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Currency</Label>
              <Select value={filters.currency} onValueChange={(value) => handleFilterChange("currency", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Currencies</SelectItem>
                  {currencies.map((curr) => (
                    <SelectItem key={curr.code} value={curr.code}>
                      {curr.symbol} {curr.code}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {showUserFilter && (
            <div className="space-y-2">
              <Label>User</Label>
              <Select value={filters.user} onValueChange={(value) => handleFilterChange("user", value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  <SelectItem value="1">Manager</SelectItem>
                  <SelectItem value="2">Observer</SelectItem>
                  <SelectItem value="3">User1</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  )
}
