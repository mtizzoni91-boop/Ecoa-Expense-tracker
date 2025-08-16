import type { Mission } from "./types"
import { getCountryByName } from "./countries"

// In a real application, this would be persisted in a database
// For mock, we'll use a simple in-memory map
const missionCodeCounters: { [countryCode: string]: number } = {}

export function generateMissionCode(missionName: string, countryName: string, existingMissions: Mission[]): string {
  const country = getCountryByName(countryName)
  const countryCode = country?.currency.substring(0, 2).toUpperCase() || "XX" // Use first two letters of currency code as country code fallback

  // Find the highest existing sequential number for this country
  const missionsForCountry = existingMissions.filter(
    (m) => m.country === countryName && m.missionCode?.startsWith(countryCode),
  )
  let maxSeqNum = 0
  missionsForCountry.forEach((m) => {
    const parts = m.missionCode?.match(/([A-Z]{2})(\d+)/)
    if (parts && parts[1] === countryCode) {
      const seqNum = Number.parseInt(parts[2], 10)
      if (!isNaN(seqNum) && seqNum > maxSeqNum) {
        maxSeqNum = seqNum
      }
    }
  })

  const nextSeqNum = maxSeqNum + 1
  return `${countryCode}${nextSeqNum}`
}
