import type { WeaponType, PlayerId, BodyPart, HitResult, FootworkType } from '@/types/game';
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
  ): { scorer: PlayerId | null; isSimultaneous: boolean; isRiposte: boolean } => {
    const weapon = WEAPONS[weaponType];
    const validHit1 = hit1 && hit1.valid;
    const validHit2 = hit2 && hit2.valid;

    if (weapon.simultaneousScoring) {
      if (validHit1 && validHit2) {
        return { scorer: null, isSimultaneous: true, isRiposte: false };
      }
      if (validHit1) return { scorer: hit1!.attacker, isSimultaneous: false, isRiposte: hit1!.isRiposte };
      if (validHit2) return { scorer: hit2!.attacker, isSimultaneous: false, isRiposte: hit2!.isRiposte };
      return { scorer: null, isSimultaneous: false, isRiposte: false };
    }

    if (weapon.hasPriorityRule) {
      if (validHit1 && validHit2) {
        if (priorityPlayer === 'player1') {
          return { scorer: 'player1', isSimultaneous: false, isRiposte: hit1!.isRiposte };
        }
        if (priorityPlayer === 'player2') {
          return { scorer: 'player2', isSimultaneous: false, isRiposte: hit2!.isRiposte };
        }
        return { scorer: null, isSimultaneous: true, isRiposte: false };
      }
      if (validHit1) {
        return { scorer: hit1!.attacker, isSimultaneous: false, isRiposte: hit1!.isRiposte };
      }
      if (validHit2) {
        return { scorer: hit2!.attacker, isSimultaneous: false, isRiposte: hit2!.isRiposte };
      }
      return { scorer: null, isSimultaneous: false, isRiposte: false };
    }

    if (validHit1 && validHit2) {
      return { scorer: null, isSimultaneous: true, isRiposte: false };
    }
    if (validHit1) return { scorer: hit1!.attacker, isSimultaneous: false, isRiposte: hit1!.isRiposte };
    if (validHit2) return { scorer: hit2!.attacker, isSimultaneous: false, isRiposte: hit2!.isRiposte };
    return { scorer: null, isSimultaneous: false, isRiposte: false };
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

  const getWeaponTip = (
    weaponType: WeaponType
  ): number => {
    const weapon = WEAPONS[weaponType];
    return weapon.swordLength;
  };

  const getAttackDuration = (
    weaponType: WeaponType
  ): number => {
    const weapon = WEAPONS[weaponType];
    return weapon.attackDuration;
  };

  const getAttackCooldown = (
    weaponType: WeaponType
  ): number => {
    const weapon = WEAPONS[weaponType];
    return weapon.attackCooldown;
  };

  const getParryDuration = (
    weaponType: WeaponType
  ): number => {
    const weapon = WEAPONS[weaponType];
    return weapon.parryDuration;
  };

  const getParryCooldown = (
    weaponType: WeaponType
  ): number => {
    const weapon = WEAPONS[weaponType];
    return weapon.parryCooldown;
  };

  const getRiposteWindow = (
    weaponType: WeaponType
  ): number => {
    const weapon = WEAPONS[weaponType];
    return weapon.riposteWindow;
  };

  const hasSlashAttack = (
    weaponType: WeaponType
  ): boolean => {
    const weapon = WEAPONS[weaponType];
    return weapon.hasSlashAttack;
  };

  const getFootworkDescription = (type: FootworkType): { name: string; description: string; key?: string } => {
    switch (type) {
      case 'lunge':
        return { name: '弓步', description: '快速向前冲刺，大幅增加攻击距离', key: 'E' };
      case 'flick':
        return { name: '弹跳步', description: '快速上下弹跳，用于欺骗对手' };
      case 'cross':
        return { name: '交叉步', description: '侧向快速移动，用于调整站位' };
      default:
        return { name: '普通移动', description: '基础移动方式' };
    }
  };

  const getParryTimingScore = (parryProgress: number): number => {
    const perfectWindow = [0.3, 0.5];
    const goodWindow = [0.2, 0.7];
    const okWindow = [0.1, 0.85];

    if (parryProgress >= perfectWindow[0] && parryProgress <= perfectWindow[1]) {
      return 100;
    }
    if (parryProgress >= goodWindow[0] && parryProgress <= goodWindow[1]) {
      return 70;
    }
    if (parryProgress >= okWindow[0] && parryProgress <= okWindow[1]) {
      return 40;
    }
    return 10;
  };

  return {
    getWeaponInfo,
    isValidTarget,
    resolveHit,
    checkWinner,
    shouldEnterOvertime,
    getWeaponTip,
    getAttackDuration,
    getAttackCooldown,
    getParryDuration,
    getParryCooldown,
    getRiposteWindow,
    hasSlashAttack,
    getFootworkDescription,
    getParryTimingScore,
  };
}
