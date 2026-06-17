import type { FencerState, WeaponType, AIStyle, FootworkType } from '@/types/game';
import { WEAPONS, SWORD, FENCER, PISTE, FOOTWORK } from '@/utils/constants';
import { triggerParry, triggerRiposteWindow, startFootwork } from './useFencerController';

interface AIState {
  lastDecisionTime: number;
  decisionCooldown: number;
  targetX: number;
  targetY: number;
  shouldAttack: boolean;
  shouldParry: boolean;
  shouldFootwork: FootworkType | null;
  moveDirection: 'forward' | 'backward' | 'none';
  reactionDelay: number;
  lastAttackTime: number;
  lastParryTime: number;
  attackPattern: number;
  feintCount: number;
  isFeinting: boolean;
  feintStartTime: number;
}

const aiStates = new WeakMap<FencerState, AIState>();

function getAIState(fencer: FencerState): AIState {
  if (!aiStates.has(fencer)) {
    aiStates.set(fencer, {
      lastDecisionTime: 0,
      decisionCooldown: 150,
      targetX: fencer.x,
      targetY: fencer.y,
      shouldAttack: false,
      shouldParry: false,
      shouldFootwork: null,
      moveDirection: 'none',
      reactionDelay: 200,
      lastAttackTime: 0,
      lastParryTime: 0,
      attackPattern: 0,
      feintCount: 0,
      isFeinting: false,
      feintStartTime: 0,
    });
  }
  return aiStates.get(fencer)!;
}

function getDistance(f1: FencerState, f2: FencerState): number {
  const dx = f1.x - f2.x;
  const dy = f1.y - f2.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function isInAttackRange(
  attacker: FencerState,
  defender: FencerState,
  swordLength: number
): boolean {
  const dist = getDistance(attacker, defender);
  return dist < swordLength + FENCER.WIDTH / 2 + SWORD.HIT_RANGE + 5;
}

function updateAIState(
  aiFencer: FencerState,
  opponent: FencerState,
  currentTime: number,
  weaponType: WeaponType,
  style: AIStyle
) {
  const state = getAIState(aiFencer);
  const weapon = WEAPONS[weaponType];
  const swordLength = weapon.swordLength;

  if (currentTime - state.lastDecisionTime < state.decisionCooldown) return;
  state.lastDecisionTime = currentTime;

  const dist = getDistance(aiFencer, opponent);
  const inRange = isInAttackRange(aiFencer, opponent, swordLength);
  const opponentAttacking = opponent.isAttacking;
  const opponentCanRiposte = opponent.canRiposte;

  if (style === 'aggressive') {
    state.decisionCooldown = 120 + Math.random() * 80;

    if (dist > swordLength + 10) {
      state.moveDirection = 'forward';
      state.shouldFootwork = Math.random() < 0.3 ? 'lunge' : null;
    } else if (dist < swordLength) {
      state.moveDirection = 'backward';
    } else {
      state.moveDirection = 'none';
    }

    if (inRange && !opponentAttacking) {
      const attackChance = 0.4 + (state.feintCount > 1 ? 0.3 : 0);
      if (Math.random() < attackChance && currentTime - state.lastAttackTime > weapon.attackCooldown + 200) {
        state.shouldAttack = true;
        state.lastAttackTime = currentTime;
        state.feintCount = 0;
        state.isFeinting = false;
      } else if (Math.random() < 0.2 && !state.isFeinting) {
        state.isFeinting = true;
        state.feintStartTime = currentTime;
        state.feintCount++;
      }
    }

    if (opponentAttacking && inRange) {
      if (Math.random() < 0.35 && currentTime - state.lastParryTime > weapon.parryCooldown + 300) {
        state.shouldParry = true;
        state.lastParryTime = currentTime;
      }
    }

    if (aiFencer.canRiposte && inRange && currentTime - state.lastAttackTime > 200) {
      state.shouldAttack = true;
      state.lastAttackTime = currentTime;
    }

    const yDiff = opponent.y - aiFencer.y;
    if (Math.abs(yDiff) > 3) {
      state.targetY = opponent.y + (Math.random() - 0.5) * 4;
    }
  }

  if (style === 'defensive') {
    state.decisionCooldown = 180 + Math.random() * 100;

    const preferredDist = swordLength + 12;
    if (dist < preferredDist - 3) {
      state.moveDirection = 'backward';
      if (Math.random() < 0.25) {
        state.shouldFootwork = 'flick';
      }
    } else if (dist > preferredDist + 5) {
      state.moveDirection = 'forward';
    } else {
      state.moveDirection = 'none';
    }

    if (opponentAttacking && inRange) {
      if (Math.random() < 0.7 && currentTime - state.lastParryTime > weapon.parryCooldown + 150) {
        state.shouldParry = true;
        state.lastParryTime = currentTime;
      }
    }

    if (aiFencer.canRiposte && inRange) {
      state.shouldAttack = true;
      state.lastAttackTime = currentTime;
    }

    if (!opponentAttacking && inRange && currentTime - state.lastAttackTime > weapon.attackCooldown + 800) {
      if (Math.random() < 0.2) {
        state.shouldAttack = true;
        state.lastAttackTime = currentTime;
      }
    }

    const yDiff = opponent.y - aiFencer.y;
    if (Math.abs(yDiff) > 2) {
      state.targetY = aiFencer.y + Math.sign(yDiff) * 0.5;
    }
  }

  if (style === 'balanced') {
    state.decisionCooldown = 150 + Math.random() * 100;

    const preferredDist = swordLength + 8;
    if (dist < preferredDist - 4) {
      state.moveDirection = 'backward';
    } else if (dist > preferredDist + 4) {
      state.moveDirection = 'forward';
      if (Math.random() < 0.15) {
        state.shouldFootwork = 'lunge';
      }
    } else {
      state.moveDirection = 'none';
    }

    if (opponentAttacking && inRange) {
      if (Math.random() < 0.55 && currentTime - state.lastParryTime > weapon.parryCooldown + 200) {
        state.shouldParry = true;
        state.lastParryTime = currentTime;
      }
    }

    if (aiFencer.canRiposte && inRange) {
      state.shouldAttack = true;
      state.lastAttackTime = currentTime;
    }

    if (!opponentAttacking && inRange && currentTime - state.lastAttackTime > weapon.attackCooldown + 500) {
      if (Math.random() < 0.3) {
        state.shouldAttack = true;
        state.lastAttackTime = currentTime;
      }
    }

    const yDiff = opponent.y - aiFencer.y;
    if (Math.abs(yDiff) > 2.5) {
      state.targetY = opponent.y + (Math.random() - 0.5) * 3;
    }
  }

  state.targetX = aiFencer.x;
}

function executeAIActions(
  aiFencer: FencerState,
  opponent: FencerState,
  deltaTime: number,
  currentTime: number,
  weaponType: WeaponType
) {
  const state = getAIState(aiFencer);
  const weapon = WEAPONS[weaponType];
  const speedFactor = deltaTime / 16.67;
  const speed = FENCER.MOVE_SPEED * speedFactor * 0.85;

  if (state.moveDirection === 'forward' && aiFencer.footwork === 'idle') {
    if (aiFencer.facing === 'right') {
      aiFencer.x += speed;
    } else {
      aiFencer.x -= speed;
    }
  } else if (state.moveDirection === 'backward' && aiFencer.footwork === 'idle') {
    if (aiFencer.facing === 'right') {
      aiFencer.x -= speed;
    } else {
      aiFencer.x += speed;
    }
  }

  const yDiff = state.targetY - aiFencer.y;
  if (Math.abs(yDiff) > 0.5 && aiFencer.footwork === 'idle') {
    aiFencer.y += Math.sign(yDiff) * Math.min(Math.abs(yDiff), speed * FENCER.JUMP_HEIGHT);
  }

  aiFencer.x = Math.max(PISTE.MIN_X, Math.min(PISTE.MAX_X, aiFencer.x));
  aiFencer.y = Math.max(PISTE.MIN_Y, Math.min(PISTE.MAX_Y, aiFencer.y));

  if (state.shouldParry && !aiFencer.isParrying && !aiFencer.isAttacking) {
    triggerParry(aiFencer, currentTime, weaponType);
    state.shouldParry = false;
  }

  if (state.shouldAttack && !aiFencer.isAttacking && !aiFencer.isParrying && currentTime >= aiFencer.attackCooldownEnd) {
    aiFencer.isAttacking = true;
    aiFencer.attackStartTime = currentTime;
    aiFencer.attackProgress = 0;
    aiFencer.attackCooldownEnd = currentTime + weapon.attackDuration + weapon.attackCooldown;
    aiFencer.attackCount++;
    state.shouldAttack = false;
  }

  if (state.shouldFootwork && aiFencer.footwork === 'idle' && state.moveDirection !== 'none') {
    const dir = state.moveDirection === 'forward' ? 1 : -1;
    const facingDir = aiFencer.facing === 'right' ? 1 : -1;
    startFootwork(aiFencer, state.shouldFootwork, currentTime, dir * facingDir > 0 ? 1 : -1);
    state.shouldFootwork = null;
  }

  if (aiFencer.isAttacking) {
    const elapsed = currentTime - aiFencer.attackStartTime;
    if (elapsed >= weapon.attackDuration) {
      aiFencer.isAttacking = false;
      aiFencer.attackProgress = 0;
    } else {
      aiFencer.attackProgress = elapsed / weapon.attackDuration;
    }
  }

  if (aiFencer.isParrying) {
    const elapsed = currentTime - aiFencer.parryStartTime;
    if (elapsed >= weapon.parryDuration) {
      aiFencer.isParrying = false;
      aiFencer.parryProgress = 0;
    } else {
      aiFencer.parryProgress = elapsed / weapon.parryDuration;
    }
  }

  if (aiFencer.canRiposte && currentTime > aiFencer.riposteWindowEnd) {
    aiFencer.canRiposte = false;
  }

  if (aiFencer.footwork !== 'idle') {
    const duration = aiFencer.footwork === 'lunge' ? FOOTWORK.LUNGE_DURATION
      : aiFencer.footwork === 'flick' ? FOOTWORK.FLICK_DURATION
      : FOOTWORK.CROSS_DURATION;
    const elapsed = currentTime - aiFencer.footworkStartTime;

    if (elapsed >= duration) {
      aiFencer.footwork = 'idle';
      aiFencer.footworkProgress = 0;
      aiFencer.footworkVelocityX = 0;
      aiFencer.footworkVelocityY = 0;
    } else {
      aiFencer.footworkProgress = elapsed / duration;
      const progress = aiFencer.footworkProgress;
      let velocityFactor = Math.sin(progress * Math.PI) * 2;

      const dir = aiFencer.facing === 'right' ? 1 : -1;
      const velocity = aiFencer.footwork === 'lunge' ? FOOTWORK.LUNGE_DISTANCE
        : aiFencer.footwork === 'flick' ? FOOTWORK.FLICK_DISTANCE
        : FOOTWORK.CROSS_DISTANCE;
      aiFencer.x += dir * velocity * velocityFactor * 0.05;

      if (aiFencer.footwork === 'flick') {
        const jumpFactor = Math.sin(progress * Math.PI) * 3;
        aiFencer.y -= jumpFactor * 0.1;
      }
    }
  }

  if (aiFencer.isHit) {
    if (currentTime - aiFencer.hitFlashTime > 300) {
      aiFencer.isHit = false;
    }
  }
}

export function useAI() {
  const updateAI = (
    aiFencer: FencerState,
    opponent: FencerState,
    deltaTime: number,
    currentTime: number,
    weaponType: WeaponType,
    style: AIStyle = 'balanced'
  ) => {
    updateAIState(aiFencer, opponent, currentTime, weaponType, style);
    executeAIActions(aiFencer, opponent, deltaTime, currentTime, weaponType);
  };

  return {
    updateAI,
  };
}
