import { describe, it, expect } from 'vitest'
import { mulberry32 } from '@/lib/procedural/mulberry32'

describe('mulberry32', () => {
  it('same seed produces same sequence', () => {
    const rng1 = mulberry32(12345)
    const rng2 = mulberry32(12345)
    for (let i = 0; i < 100; i++) {
      expect(rng1()).toBe(rng2())
    }
  })

  it('different seeds produce different sequences', () => {
    const rng1 = mulberry32(12345)
    const rng2 = mulberry32(54321)
    let same = 0
    for (let i = 0; i < 100; i++) if (rng1() === rng2()) same++
    expect(same).toBeLessThan(5)
  })
})