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

  const getSwordTipPosition = (fencer: FencerState) => {
    const direction = fencer.facing === 'right' ? 1 : -1;
    const attackOffset = fencer.isAttacking ? Math.sin(fencer.attackProgress * Math.PI) * SWORD.LENGTH * 0.4 : 0;
    const baseOffset = (FENCER.WIDTH / 2 + SWORD.LENGTH * 0.5);

    return {
      x: fencer.x + direction * (baseOffset + attackOffset),
      y: fencer.y - FENCER.HEIGHT * 0.15,
    };
  };

  const checkSwordHit = (
    attacker: FencerState,
    defender: FencerState
  ): { hit: boolean; bodyPart: BodyPart | null } => {
    if (!attacker.isAttacking) {
      return { hit: false, bodyPart: null };
    }

    const tipPos = getSwordTipPosition(attacker);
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
        return { hit: true, bodyPart: part };
      }
    }

    return { hit: false, bodyPart: null };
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

  return {
    getFencerBounds,
    getBodyPartBounds,
    getSwordTipPosition,
    checkSwordHit,
    checkFencerCollision,
    resolveFencerCollision,
  };
}
