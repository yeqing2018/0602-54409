import type { FencerState, BodyPart } from '@/types/game';
import { FENCER, SWORD } from '@/utils/constants';

export function useCollision() {
  const getFencerBounds = (fencer: FencerState) => {
    const halfWidth = FENCER.WIDTH / 2;
    return {
      left: fencer.x - halfWidth,
      right: fencer.x + halfWidth,
      top: fencer.y - FENCER.HEIGHT / 2,
      bottom: fencer.y + FENCER.HEIGHT / 2,
    };
  };

  const getBodyPartBounds = (fencer: FencerState): Record<BodyPart, { left: number; right: number; top: number; bottom: number }> => {
    const halfWidth = FENCER.WIDTH / 2;
    const top = fencer.y - FENCER.HEIGHT / 2;
    const unit = FENCER.HEIGHT / 6;

    return {
      head: {
        left: fencer.x - halfWidth * 0.5,
        right: fencer.x + halfWidth * 0.5,
        top: top,
        bottom: top + unit * 1.2,
      },
      mask: {
        left: fencer.x - halfWidth * 0.6,
        right: fencer.x + halfWidth * 0.6,
        top: top,
        bottom: top + unit * 1.5,
      },
      torso: {
        left: fencer.x - halfWidth * 0.8,
        right: fencer.x + halfWidth * 0.8,
        top: top + unit * 1.2,
        bottom: top + unit * 3.8,
      },
      arms: {
        left: fencer.x - halfWidth * 1.2,
        right: fencer.x + halfWidth * 1.2,
        top: top + unit * 1.2,
        bottom: top + unit * 3,
      },
      legs: {
        left: fencer.x - halfWidth * 0.7,
        right: fencer.x + halfWidth * 0.7,
        top: top + unit * 3.8,
        bottom: top + unit * 6,
      },
    };
  };

  const getSwordTipPosition = (fencer: FencerState, swordLength: number = SWORD.LENGTH) => {
    const direction = fencer.facing === 'right' ? 1 : -1;
    const attackOffset = fencer.isAttacking ? Math.sin(fencer.attackProgress * Math.PI) * swordLength * 0.5 : 0;
    const baseOffset = (FENCER.WIDTH / 2 + swordLength * 0.4);
    const verticalOffset = fencer.isAttacking ? Math.sin(fencer.attackProgress * Math.PI) * 2 : 0;

    return {
      x: fencer.x + direction * (baseOffset + attackOffset),
      y: fencer.y - FENCER.HEIGHT * 0.15 - verticalOffset,
    };
  };

  const getSwordBasePosition = (fencer: FencerState) => {
    const direction = fencer.facing === 'right' ? 1 : -1;
    return {
      x: fencer.x + direction * (FENCER.WIDTH / 2),
      y: fencer.y - FENCER.HEIGHT * 0.15,
    };
  };

  const getSwordMidPosition = (fencer: FencerState, swordLength: number = SWORD.LENGTH) => {
    const tip = getSwordTipPosition(fencer, swordLength);
    const base = getSwordBasePosition(fencer);
    return {
      x: (tip.x + base.x) / 2,
      y: (tip.y + base.y) / 2,
    };
  };

  const pointToLineDistance = (
    px: number, py: number,
    x1: number, y1: number,
    x2: number, y2: number
  ): number => {
    const A = px - x1;
    const B = py - y1;
    const C = x2 - x1;
    const D = y2 - y1;

    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;
    if (lenSq !== 0) param = dot / lenSq;

    let xx, yy;
    if (param < 0) {
      xx = x1; yy = y1;
    } else if (param > 1) {
      xx = x2; yy = y2;
    } else {
      xx = x1 + param * C;
      yy = y1 + param * D;
    }

    const dx = px - xx;
    const dy = py - yy;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const checkSwordClash = (
    fencer1: FencerState,
    fencer2: FencerState,
    swordLength: number = SWORD.LENGTH
  ): boolean => {
    if (!fencer1.isAttacking && !fencer2.isAttacking) return false;
    if (!fencer1.isParrying && !fencer2.isParrying && !fencer1.isAttacking && !fencer2.isAttacking) return false;

    const tip1 = getSwordTipPosition(fencer1, swordLength);
    const base1 = getSwordBasePosition(fencer1);
    const tip2 = getSwordTipPosition(fencer2, swordLength);
    const base2 = getSwordBasePosition(fencer2);

    const dist = pointToLineDistance(tip2.x, tip2.y, base1.x, base1.y, tip1.x, tip1.y);
    return dist < SWORD.CLASH_RANGE;
  };

  const checkParry = (
    defender: FencerState,
    attacker: FencerState,
    swordLength: number = SWORD.LENGTH
  ): boolean => {
    if (!defender.isParrying) return false;
    if (!attacker.isAttacking) return false;

    const parryProgress = defender.parryProgress;
    const parryPeak = parryProgress >= 0.2 && parryProgress <= 0.7;

    if (!parryPeak) return false;

    const attackerTip = getSwordTipPosition(attacker, swordLength);
    const defenderTip = getSwordTipPosition(defender, swordLength);
    const defenderBase = getSwordBasePosition(defender);

    const distToSword = pointToLineDistance(
      attackerTip.x, attackerTip.y,
      defenderBase.x, defenderBase.y,
      defenderTip.x, defenderTip.y
    );

    return distToSword < SWORD.HIT_RANGE * 1.8;
  };

  const checkSwordHit = (
    attacker: FencerState,
    defender: FencerState,
    swordLength: number = SWORD.LENGTH
  ): { hit: boolean; bodyPart: BodyPart | null; parried: boolean } => {
    if (!attacker.isAttacking) {
      return { hit: false, bodyPart: null, parried: false };
    }

    const parried = checkParry(defender, attacker, swordLength);
    if (parried) {
      return { hit: false, bodyPart: null, parried: true };
    }

    const tipPos = getSwordTipPosition(attacker, swordLength);
    const defenderParts = getBodyPartBounds(defender);

    const hitRange = SWORD.HIT_RANGE;

    const partsOrder: BodyPart[] = ['head', 'mask', 'torso', 'arms', 'legs'];

    for (const part of partsOrder) {
      const bounds = defenderParts[part];
      if (
        tipPos.x >= bounds.left - hitRange &&
        tipPos.x <= bounds.right + hitRange &&
        tipPos.y >= bounds.top - hitRange &&
        tipPos.y <= bounds.bottom + hitRange
      ) {
        return { hit: true, bodyPart: part, parried: false };
      }
    }

    return { hit: false, bodyPart: null, parried: false };
  };

  const checkFencerCollision = (
    fencer1: FencerState,
    fencer2: FencerState
  ): boolean => {
    const b1 = getFencerBounds(fencer1);
    const b2 = getFencerBounds(fencer2);
    return !(
      b1.right < b2.left ||
      b1.left > b2.right ||
      b1.bottom < b2.top ||
      b1.top > b2.bottom
    );
  };

  const resolveFencerCollision = (
    fencer1: FencerState,
    fencer2: FencerState
  ) => {
    if (!checkFencerCollision(fencer1, fencer2)) return;

    const overlap = (fencer1.x < fencer2.x ? -1 : 1) * (FENCER.WIDTH * 0.55);
    const midPoint = (fencer1.x + fencer2.x) / 2;

    fencer1.x = midPoint + overlap;
    fencer2.x = midPoint - overlap;
  };

  const getDistanceBetweenFencers = (f1: FencerState, f2: FencerState): number => {
    const dx = f1.x - f2.x;
    const dy = f1.y - f2.y;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const isInAttackRange = (
    attacker: FencerState,
    defender: FencerState,
    swordLength: number = SWORD.LENGTH
  ): boolean => {
    const dist = getDistanceBetweenFencers(attacker, defender);
    return dist < swordLength + FENCER.WIDTH / 2 + SWORD.HIT_RANGE;
  };

  return {
    getFencerBounds,
    getBodyPartBounds,
    getSwordTipPosition,
    getSwordBasePosition,
    getSwordMidPosition,
    checkSwordHit,
    checkSwordClash,
    checkParry,
    checkFencerCollision,
    resolveFencerCollision,
    getDistanceBetweenFencers,
    isInAttackRange,
  };
}
