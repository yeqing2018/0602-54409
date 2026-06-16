import type { WeaponType, PlayerId, BodyPart, HitResult } from '@/types/game';
import { WEAPONS, GAME } from '@/utils/constants';

export function useGameRules() {
  const getWeaponInfo = (weaponType: WeaponType) => {
    return WEAPONS[weaponType];
  };

  const isValidTarget = (
    weaponType: WeaponType,
    bodyPart: BodyPart | null
  ): boolean => {
    if (!bodyPart) return false;
    const weapon = WEAPONS[weaponType];
    return weapon.targetAreas.includes(bodyPart);
  };

  const resolveHit = (
    weaponType: WeaponType,
    hit1: HitResult | null,
    hit2: HitResult | null,
    priorityPlayer: PlayerId | null
  ): { scorer: PlayerId | null; isSimultaneous: boolean } => {
    const weapon = WEAPONS[weaponType];
    const validHit1 = hit1 && hit1.valid;
    const validHit2 = hit2 && hit2.valid;

    if (weapon.simultaneousScoring) {
      if (validHit1 && validHit2) {
        return { scorer: null, isSimultaneous: true };
      }
      if (validHit1) return { scorer: hit1!.attacker, isSimultaneous: false };
      if (validHit2) return { scorer: hit2!.attacker, isSimultaneous: false };
      return { scorer: null, isSimultaneous: false };
    }

    if (weapon.hasPriorityRule) {
      if (validHit1 && validHit2) {
        if (priorityPlayer === 'player1') {
          return { scorer: 'player1', isSimultaneous: false };
        }
        if (priorityPlayer === 'player2') {
          return { scorer: 'player2', isSimultaneous: false };
        }
        return { scorer: null, isSimultaneous: true };
      }
      if (validHit1) {
        return { scorer: hit1!.attacker, isSimultaneous: false };
      }
      if (validHit2) {
        return { scorer: hit2!.attacker, isSimultaneous: false };
      }
      return { scorer: null, isSimultaneous: false };
    }

    if (validHit1 && validHit2) {
      return { scorer: null, isSimultaneous: true };
    }
    if (validHit1) return { scorer: hit1!.attacker, isSimultaneous: false };
    if (validHit2) return { scorer: hit2!.attacker, isSimultaneous: false };
    return { scorer: null, isSimultaneous: false };
  };

  const checkWinner = (
    score1: number,
    score2: number,
    timeRemaining: number,
    isOvertime: boolean,
    priorityOwner: PlayerId | null = null
  ): PlayerId | null => {
    if (score1 >= GAME.WIN_SCORE) return 'player1';
    if (score2 >= GAME.WIN_SCORE) return 'player2';

    if (timeRemaining <= 0 && !isOvertime) {
      if (score1 > score2) return 'player1';
      if (score2 > score1) return 'player2';
      return null;
    }

    if (timeRemaining <= 0 && isOvertime) {
      if (score1 > score2) return 'player1';
      if (score2 > score1) return 'player2';
      if (score1 === score2) {
        if (priorityOwner) return priorityOwner;
        return Math.random() < 0.5 ? 'player1' : 'player2';
      }
    }

    return null;
  };

  const shouldEnterOvertime = (
    score1: number,
    score2: number,
    timeRemaining: number,
    isOvertime: boolean
  ): boolean => {
    return timeRemaining <= 0 && !isOvertime && score1 === score2;
  };

  return {
    getWeaponInfo,
    isValidTarget,
    resolveHit,
    checkWinner,
    shouldEnterOvertime,
  };
}
