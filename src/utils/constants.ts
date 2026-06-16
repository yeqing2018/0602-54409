import type { WeaponInfo, KeyMapping } from '@/types/game';

export const PISTE = {
  WIDTH: 100,
  HEIGHT: 100,
  MIN_X: 5,
  MAX_X: 95,
  MIN_Y: 30,
  MAX_Y: 70,
};

export const FENCER = {
  WIDTH: 6,
  HEIGHT: 18,
  MOVE_SPEED: 0.8,
  JUMP_HEIGHT: 0.6,
};

export const SWORD = {
  LENGTH: 10,
  HIT_RANGE: 1.5,
  ATTACK_DURATION: 250,
  ATTACK_COOLDOWN: 350,
};

export const GAME = {
  WIN_SCORE: 15,
  DURATION: 180,
  OVERTIME_DURATION: 60,
};

export const WEAPONS: Record<string, WeaponInfo> = {
  foil: {
    type: 'foil',
    name: '花剑',
    nameEn: 'Foil',
    description: '最传统的击剑武器，仅躯干为有效部位，拥有严格的优先权规则。适合技巧型玩家。',
    targetAreas: ['torso'],
    hasPriorityRule: true,
    simultaneousScoring: false,
  },
  epee: {
    type: 'epee',
    name: '重剑',
    nameEn: 'Épée',
    description: '全身均为有效部位，同时刺中双方各得1分，强调精准与时机把握。',
    targetAreas: ['head', 'torso', 'arms', 'legs', 'mask'],
    hasPriorityRule: false,
    simultaneousScoring: true,
  },
  sabre: {
    type: 'sabre',
    name: '佩剑',
    nameEn: 'Sabre',
    description: '腰部以上为有效部位，既可以刺也可以劈，速度最快的武器。',
    targetAreas: ['head', 'torso', 'arms', 'mask'],
    hasPriorityRule: true,
    simultaneousScoring: false,
  },
};

export const KEY_MAPPING: KeyMapping = {
  player1: {
    forward: 'd',
    backward: 'a',
    up: 'w',
    down: 's',
    attack: ' ',
  },
  player2: {
    forward: 'arrowleft',
    backward: 'arrowright',
    up: 'arrowup',
    down: 'arrowdown',
    attack: 'enter',
  },
};

export const PLAYER_COLORS = {
  player1: '#dc2626',
  player2: '#2563eb',
};

export const PLAYER_NAMES = {
  player1: '红方',
  player2: '蓝方',
};

export const INITIAL_POSITIONS = {
  player1: { x: 30, y: 50, facing: 'right' as const },
  player2: { x: 70, y: 50, facing: 'left' as const },
};
