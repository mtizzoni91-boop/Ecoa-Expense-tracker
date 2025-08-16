import type { Currency } from "./types"

// Mock exchange rate API service
export class CurrencyService {
  private static instance: CurrencyService
  private currencies: Currency[] = [
    { code: "USD", name: "US Dollar", symbol: "$", rate: 1.0, lastUpdated: new Date().toISOString() },
    { code: "EUR", name: "Euro", symbol: "€", rate: 0.85, lastUpdated: new Date().toISOString() },
    { code: "GBP", name: "British Pound", symbol: "£", rate: 0.73, lastUpdated: new Date().toISOString() },
    { code: "JPY", name: "Japanese Yen", symbol: "¥", rate: 110.0, lastUpdated: new Date().toISOString() },
    { code: "CAD", name: "Canadian Dollar", symbol: "C$", rate: 1.25, lastUpdated: new Date().toISOString() },
    { code: "AUD", name: "Australian Dollar", symbol: "A$", rate: 1.35, lastUpdated: new Date().toISOString() },
    { code: "CHF", name: "Swiss Franc", symbol: "CHF", rate: 0.92, lastUpdated: new Date().toISOString() },
    { code: "CNY", name: "Chinese Yuan", symbol: "¥", rate: 6.45, lastUpdated: new Date().toISOString() },
    { code: "INR", name: "Indian Rupee", symbol: "₹", rate: 74.5, lastUpdated: new Date().toISOString() },
    { code: "BRL", name: "Brazilian Real", symbol: "R$", rate: 5.2, lastUpdated: new Date().toISOString() },
    { code: "ZAR", name: "South African Rand", symbol: "R", rate: 14.8, lastUpdated: new Date().toISOString() },
    { code: "KES", name: "Kenyan Shilling", symbol: "KSh", rate: 108.0, lastUpdated: new Date().toISOString() },
    { code: "NGN", name: "Nigerian Naira", symbol: "₦", rate: 411.0, lastUpdated: new Date().toISOString() },
    { code: "EGP", name: "Egyptian Pound", symbol: "£", rate: 15.7, lastUpdated: new Date().toISOString() },
    { code: "MAD", name: "Moroccan Dirham", symbol: "DH", rate: 9.1, lastUpdated: new Date().toISOString() },
    { code: "TRY", name: "Turkish Lira", symbol: "₺", rate: 8.5, lastUpdated: new Date().toISOString() },
    { code: "JOD", name: "Jordanian Dinar", symbol: "JD", rate: 0.71, lastUpdated: new Date().toISOString() },
    { code: "LBP", name: "Lebanese Pound", symbol: "LL", rate: 1507.5, lastUpdated: new Date().toISOString() },
    { code: "SYP", name: "Syrian Pound", symbol: "LS", rate: 2512.0, lastUpdated: new Date().toISOString() },
  ]

  static getInstance(): CurrencyService {
    if (!CurrencyService.instance) {
      CurrencyService.instance = new CurrencyService()
    }
    return CurrencyService.instance
  }

  async fetchExchangeRates(): Promise<Currency[]> {
    // Simulate API call to fetch real exchange rates
    await new Promise((resolve) => setTimeout(resolve, 1000))

    // In real implementation, this would call a service like exchangerate-api.com
    const updatedCurrencies = this.currencies.map((currency) => ({
      ...currency,
      rate: currency.code === "USD" ? 1.0 : currency.rate * (0.95 + Math.random() * 0.1), // Simulate rate fluctuation
      lastUpdated: new Date().toISOString(),
    }))

    this.currencies = updatedCurrencies
    localStorage.setItem("currencies", JSON.stringify(updatedCurrencies))
    return updatedCurrencies
  }

  getCurrencies(): Currency[] {
    const stored = localStorage.getItem("currencies")
    if (stored) {
      this.currencies = JSON.parse(stored)
    }
    return this.currencies
  }

  convertToUSD(amount: number, fromCurrency: string): number {
    const currency = this.currencies.find((c) => c.code === fromCurrency)
    if (!currency) return amount
    return amount / currency.rate
  }

  addCurrency(currency: Omit<Currency, "lastUpdated">): void {
    const newCurrency: Currency = {
      ...currency,
      lastUpdated: new Date().toISOString(),
    }
    this.currencies.push(newCurrency)
    localStorage.setItem("currencies", JSON.stringify(this.currencies))
  }

  updateCurrency(code: string, updates: Partial<Currency>): void {
    const index = this.currencies.findIndex((c) => c.code === code)
    if (index !== -1) {
      this.currencies[index] = { ...this.currencies[index], ...updates, lastUpdated: new Date().toISOString() }
      localStorage.setItem("currencies", JSON.stringify(this.currencies))
    }
  }

  deleteCurrency(code: string): void {
    this.currencies = this.currencies.filter((c) => c.code !== code)
    localStorage.setItem("currencies", JSON.stringify(this.currencies))
  }
}
