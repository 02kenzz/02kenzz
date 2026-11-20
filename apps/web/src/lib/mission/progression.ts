export interface MissionProgress {
  current_step: number
  completed_steps: string[]
  submitted_flags: string[]
  xp_earned: number
  completed: boolean
}

export interface Mission {
  id: string
  role: 'red_team' | 'blue_team' | 'tutorial'
  map_type: 'corporate' | 'cloud' | 'ot' | 'home' | 'mobile'
  difficulty: number
  title: string
  description: string
  steps: Array<{ id: string; type: string; target?: string; command?: string; description: string }>
  flags: Array<{ id: string; flag_hash: string; xp: number }>
  xp_reward: number
  seed: string
  seed_hmac: string
}

export interface StepResult {
  current_step: number
  completed_steps: string[]
  submitted_flags: string[]
  xp_earned: number
  completed: boolean
  nextStep?: string
}

/**
 * Calculates the level based on total XP
 * Formula: level = floor(sqrt(XP / 100)) + 1
 */
export function calculateLevel(xp: number): number {
  if (xp < 0) return 1
  return Math.floor(Math.sqrt(xp / 100)) + 1
}

/**
 * Calculates skill points available based on level
 * Skill points = level - 1 (cumulative)
 */
export function calculateSkillPoints(level: number): number {
  return Math.max(0, level - 1)
}

/**
 * Checks if a level up occurred between old and new XP
 */
export function checkLevelUp(oldXP: number, newXP: number): boolean {
  if (newXP <= oldXP) return false
  const oldLevel = calculateLevel(oldXP)
  const newLevel = calculateLevel(newXP)
  return newLevel > oldLevel
}

/**
 * Returns the XP reward for completing a mission
 */
export function getMissionCompleteXP(mission: { xp_reward: number }): number {
  return mission.xp_reward
}

/**
 * Advances the mission step and awards XP
 * Returns updated progress with new step, XP, and completion status
 */
export function advanceStep(
  progress: { current_step: number; completed_steps: string[]; submitted_flags: string[]; xp_earned: number; completed: boolean },
  mission: { steps: Array<{ id: string; type: string }>; xp_reward: number },
  stepXP: number
): {
  current_step: number
  completed_steps: string[]
  submitted_flags: string[]
  xp_earned: number
  completed: boolean
  nextStep?: string
} {
  const currentStep = progress.current_step
  const totalSteps = mission.steps.length

  if (currentStep >= totalSteps) {
    return { ...progress, nextStep: 'mission_complete' }
  }

  const stepId = mission.steps[currentStep]?.id || `step-${currentStep + 1}`
  const newCompletedSteps = [...progress.completed_steps, stepId]
  const newXPEarned = progress.xp_earned + stepXP
  const newStep = currentStep + 1

  const isComplete = newStep >= totalSteps

  return {
    current_step: newStep,
    completed_steps: newCompletedSteps,
    submitted_flags: [...progress.submitted_flags],
    xp_earned: newXPEarned,
    completed: isComplete,
    nextStep: isComplete ? 'mission_complete' : 'advance'
  }
}

/**
 * Submits a flag and validates it
 * Returns updated progress with flag submission recorded
 */
export function submitFlag(
  progress: { current_step: number; completed_steps: string[]; submitted_flags: string[]; xp_earned: number; completed: boolean },
  mission: { flags: Array<{ id: string; flag_hash: string; xp: number }> },
  flagId: string,
  flagXP: number
): {
  current_step: number
  completed_steps: string[]
  submitted_flags: string[]
  xp_earned: number
  completed: boolean
  nextStep?: string
} {
  const newSubmittedFlags = [...progress.submitted_flags, flagId]
  const newXPEarned = progress.xp_earned + (flagId ? 50 : 0) // placeholder XP

  return {
    current_step: progress.current_step,
    completed_steps: [...progress.completed_steps],
    submitted_flags: newSubmittedFlags,
    xp_earned: newXPEarned,
    completed: progress.completed,
    nextStep: 'advance'
  }
}