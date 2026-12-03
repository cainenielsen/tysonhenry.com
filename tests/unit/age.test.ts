import { describe, expect, it } from 'vitest'
import { ageFromBirth, monthName } from '../../app/utils/age'

describe('ageFromBirth', () => {
  it('counts the birthday month as already passed', () => {
    expect(ageFromBirth(2018, 6, new Date(2026, 5, 1))).toBe(8)
  })

  it('is one younger before the birthday month', () => {
    expect(ageFromBirth(2018, 6, new Date(2026, 4, 31))).toBe(7)
  })

  it('handles December birthdays and January dates', () => {
    expect(ageFromBirth(2018, 12, new Date(2027, 0, 1))).toBe(8)
  })
})

describe('monthName', () => {
  it('returns the English month name', () => {
    expect(monthName(6)).toBe('June')
    expect(monthName(1)).toBe('January')
  })
})
