import { describe, it, expect, vi } from 'vitest'
import { canUnlock, unlockNode, getUnlockRewards, getAvailableNodes, getTreeProgress } from '@/lib/skills/unlock'
import { SKILL_NODES, SkillNode } from '@/lib/skills/nodes'

describe('Skill Unlock Logic', () => {
  const mockNode: SkillNode = {
    id: 'test-node',
    tree: 'recon',
    name: 'Test Node',
    description: 'Test',
    cost: 2,
    prerequisites: ['prereq-1'],
    unlocks: { commands: ['cmd1'], hints: false, devices: [], cosmetics: [] }
  }

  it('allows unlock when prerequisites met and points available', () => {
    const state = { unlockedNodes: ['recon-1'], skillPointsAvailable: 2 }
    const node: SkillNode = { id: 'recon-2', cost: 2, prerequisites: ['recon-1'], tree: 'recon', name: 'test', description: 'test', unlocks: { commands: [], hints: false, devices: [], cosmetics: [] } }
    expect(canUnlock(state, node)).toBe(true)
  })

  it('rejects unlock when prerequisites not met', () => {
    const state = { unlockedNodes: [], skillPointsAvailable: 2 }
    const node: SkillNode = { id: 'recon-2', cost: 2, prerequisites: ['recon-1'], tree: 'recon', name: 'test', description: 'test', unlocks: { commands: [], hints: false, devices: [], cosmetics: [] } }
    expect(canUnlock(state, node)).toBe(false)
  })

  it('rejects unlock when insufficient points', () => {
    const state = { unlockedNodes: ['recon-1'], skillPointsAvailable: 1 }
    const node: SkillNode = { id: 'recon-2', cost: 2, prerequisites: ['recon-1'], tree: 'recon', name: 'test', description: 'test', unlocks: { commands: [], hints: false, devices: [], cosmetics: [] } }
    expect(canUnlock(state, node)).toBe(false)
  })

  it('unlocks node and deducts points', () => {
    const state = { unlockedNodes: ['recon-1'], skillPointsAvailable: 2 }
    const result = unlockNode({ ...state }, 'recon-2')
    expect(result.unlockedNodes).toContain('recon-2')
    expect(result.skillPointsAvailable).toBe(0)
  })

  it('returns unlock rewards for node', () => {
    const rewards = getUnlockRewards('recon-1')
    expect(rewards.commands).toContain('nmap')
    expect(rewards.commands).toContain('masscan')
  })

  it('returns available nodes for user', () => {
    const available = getAvailableNodes({ unlockedNodes: ['recon-1'], skillPointsAvailable: 2 })
    expect(available).toContain('recon-2')
  })

  it('calculates tree progress correctly', () => {
    const progress = getTreeProgress({ unlockedNodes: ['recon-1', 'recon-2'] }, 'recon')
    expect(progress.unlocked).toBe(2)
    expect(progress.total).toBeGreaterThan(0)
    expect(progress.percentage).toBeGreaterThan(0)
  })
})