import { SKILL_NODES, SkillNode } from './nodes'

export interface SkillState {
  unlockedNodes: string[]
  skillPointsAvailable: number
}

export interface SkillNodeUnlock {
  commands: string[]
  hints: boolean
  devices: string[]
  cosmetics: string[]
}

export interface UnlockResult {
  unlockedNodes: string[]
  skillPointsAvailable: number
  rewards: SkillNodeUnlock
}

export interface AvailableNode {
  id: string
  name: string
  tree: string
  cost: number
  canUnlock: boolean
}

export interface TreeProgress {
  tree: string
  unlocked: number
  total: number
  percentage: number
}

/**
 * Checks if a skill node can be unlocked
 * Returns true if all prerequisites are met and enough skill points available
 */
export function canUnlock(state: SkillState, node: SkillNode): boolean {
  // Check if already unlocked
  if (state.unlockedNodes.includes(node.id)) return false

  // Check skill points
  if (state.skillPointsAvailable < node.cost) return false

  // Check prerequisites
  for (const prereq of node.prerequisites) {
    if (!state.unlockedNodes.includes(prereq)) return false
  }

  return true
}

/**
 * Unlocks a skill node
 * Returns new state with node unlocked and points deducted
 */
export function unlockNode(state: SkillState, nodeId: string): {
  unlockedNodes: string[]
  skillPointsAvailable: number
  rewards: SkillNodeUnlock
} {
  const node = Object.values(SKILL_NODES).find(n => n.id === nodeId)
  if (!node) throw new Error(`Node ${nodeId} not found`)

  // Check if can unlock with current state
  if (!canUnlock(state, node)) {
    throw new Error('Cannot unlock node: prerequisites not met or insufficient points')
  }

  // Check if already unlocked
  if (state.unlockedNodes.includes(nodeId)) {
    throw new Error('Node already unlocked')
  }

  // Unlock the node and deduct points
  const newUnlockedNodes = [...state.unlockedNodes, node.id]
  const newSkillPoints = state.skillPointsAvailable - node.cost

  return {
    unlockedNodes: newUnlockedNodes,
    skillPointsAvailable: Math.max(0, newSkillPoints),
    rewards: node.unlocks
  }
}

/**
 * Returns the unlock rewards for a node
 */
export function getUnlockRewards(nodeId: string) {
  const node = Object.values(SKILL_NODES).find(n => n.id === nodeId)
  if (!node) return { commands: [], hints: false, devices: [], cosmetics: [] }
  return node.unlocks
}

/**
 * Returns available (unlockable) nodes for the current state
 */
export function getAvailableNodes(state: any): string[] {
  const available: string[] = []
  for (const node of Object.values(SKILL_NODES)) {
    if (!state.unlockedNodes.includes(node.id) && canUnlock(state, node)) {
      available.push(node.id)
    }
  }
  return available
}

/**
 * Returns all nodes for a given tree
 */
export function getNodesForTree(tree: string) {
  return Object.values(SKILL_NODES).filter(n => n.tree === tree)
}

/**
 * Calculates progress for a skill tree
 */
export function getTreeProgress(state: any, tree: string): { unlocked: number; total: number; percentage: number } {
  const treeNodes = getNodesForTree(tree)
  const total = treeNodes.length
  const unlocked = treeNodes.filter(n => state.unlockedNodes.includes(n.id)).length
  return {
    unlocked,
    total,
    percentage: total > 0 ? Math.round((unlocked / total) * 100) : 0
  }
}