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
  PARRY_DURATION: 200,
  PARRY_COOLDOWN: 400,
  RIPOSTE_WINDOW: 600,
  CLASH_RANGE: 2,
};

export const FOOTWORK = {
  LUNGE_DISTANCE: 15,
  LUNGE_DURATION: 350,
  LUNGE_COOLDOWN: 600,
  FLICK_DISTANCE: 5,
  FLICK_DURATION: 200,
  FLICK_COOLDOWN: 400,
  CROSS_DISTANCE: 10,
  CROSS_DURATION: 300,
  CROSS_COOLDOWN: 500,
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
    description: '最传统的击剑武器，仅躯干为有效部位，拥有严格的优先权规则。防守还击是核心战术，适合技巧型玩家。',
    targetAreas: ['torso'],
    hasPriorityRule: true,
    simultaneousScoring: false,
    attackDuration: 250,
    attackCooldown: 350,
    parryDuration: 220,
    parryCooldown: 380,
    riposteWindow: 600,
    hasSlashAttack: false,
    swordLength: 10,
    damage: 1,
  },
  epee: {
    type: 'epee',
    name: '重剑',
    nameEn: 'Épée',
    description: '全身均为有效部位，同时刺中双方各得1分，强调精准与时机把握。格挡风险较高，以距离控制为主。',
    targetAreas: ['head', 'torso', 'arms', 'legs', 'mask'],
    hasPriorityRule: false,
    simultaneousScoring: true,
    attackDuration: 300,
    attackCooldown: 450,
    parryDuration: 260,
    parryCooldown: 500,
    riposteWindow: 500,
    hasSlashAttack: false,
    swordLength: 11,
    damage: 1,
  },
  sabre: {
    type: 'sabre',
    name: '佩剑',
    nameEn: 'Sabre',
    description: '腰部以上为有效部位，既可以刺也可以劈，速度最快的武器。进攻节奏快，防守反击同样致命。',
    targetAreas: ['head', 'torso', 'arms', 'mask'],
    hasPriorityRule: true,
    simultaneousScoring: false,
    attackDuration: 200,
    attackCooldown: 280,
    parryDuration: 180,
    parryCooldown: 320,
    riposteWindow: 450,
    hasSlashAttack: true,
    swordLength: 9,
    damage: 1,
  },
};

export const KEY_MAPPING: KeyMapping = {
  player1: {
    forward: 'd',
    backward: 'a',
    up: 'w',
    down: 's',
    attack: ' ',
    parry: 'q',
    lunge: 'e',
  },
  player2: {
    forward: 'arrowleft',
    backward: 'arrowright',
    up: 'arrowup',
    down: 'arrowdown',
    attack: 'enter',
    parry: 'shift',
    lunge: 'p',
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
