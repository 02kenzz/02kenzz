import { describe, it, expect } from 'vitest'
import { advanceStep, submitFlag, calculateLevel, calculateSkillPoints, checkLevelUp, getMissionCompleteXP } from '@/lib/mission/progression'

describe('Mission Progression', () => {
  it('advances step and awards XP', () => {
    const progress = { current_step: 0, completed_steps: [], submitted_flags: [], xp_earned: 0, completed: false }
    const mission = { steps: [{id: '1', type: 'command'}, {id: '2', type: 'submit_flag'}], xp_reward: 250 }
    const result = advanceStep(progress, mission, 50)
    expect(result.current_step).toBe(1)
    expect(result.xp_earned).toBe(50)
  })

  it('calculates level from XP', () => {
    expect(calculateLevel(0)).toBe(1)
    expect(calculateLevel(99)).toBe(1)
    expect(calculateLevel(100)).toBe(2)
    expect(calculateLevel(400)).toBe(3)
  })

  it('calculates skill points from level', () => {
    expect(calculateSkillPoints(1)).toBe(0)
    expect(calculateSkillPoints(2)).toBe(1)
    expect(calculateSkillPoints(5)).toBe(4)
  })

  it('checks level up correctly', () => {
    expect(checkLevelUp(99, 100)).toBe(true)
    expect(checkLevelUp(99, 99)).toBe(false)
    expect(checkLevelUp(100, 400)).toBe(true)
  })

  it('returns mission complete XP', () => {
    const mission = { xp_reward: 250 }
    expect(getMissionCompleteXP(mission)).toBe(250)
  })
})