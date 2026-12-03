/**
 * Age in whole years from a birth year + month (1–12).
 * No birth day is stored, so a birthday month counts as already passed.
 */
export function ageFromBirth(birthYear: number, birthMonth: number, now: Date = new Date()): number {
  const age = now.getFullYear() - birthYear
  return now.getMonth() + 1 >= birthMonth ? age : age - 1
}

/** "June" for 6 */
export function monthName(month: number, locale = 'en-US'): string {
  return new Date(2000, month - 1, 1).toLocaleString(locale, { month: 'long' })
}
