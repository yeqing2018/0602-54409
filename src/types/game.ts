export type WeaponType = 'foil' | 'epee' | 'sabre';

export type PlayerId = 'player1' | 'player2';

export type GamePhase = 'select' | 'playing' | 'paused' | 'ended';

export type BodyPart = 'head' | 'torso' | 'arms' | 'legs' | 'mask';

export interface FencerState {
  id: PlayerId;
  x: number;
  y: number;
  facing: 'left' | 'right';
  isAttacking: boolean;
  attackProgress: number;
  attackStartTime: number;
  attackCooldownEnd: number;
  hasPriority: boolean;
  score: number;
  color: string;
  isHit: boolean;
  hitFlashTime: number;
}

export interface WeaponInfo {
  type: WeaponType;
  name: string;
  nameEn: string;
  description: string;
  targetAreas: BodyPart[];
  hasPriorityRule: boolean;
  simultaneousScoring: boolean;
}

export interface GameState {
  currentWeapon: WeaponType;
  phase: GamePhase;
  fencers: Record<PlayerId, FencerState>;
  timeRemaining: number;
  winner: PlayerId | null;
  lastHitBy: PlayerId | null;
  simultaneousHit: boolean;
  isOvertime: boolean;
  hitParticles: HitParticle[];
}

export interface HitParticle {
  id: number;
  x: number;
  y: number;
  color: string;
  createdAt: number;
}

export interface KeyMapping {
  player1: {
    forward: string;
    backward: string;
    up: string;
    down: string;
    attack: string;
  };
  player2: {
    forward: string;
    backward: string;
    up: string;
    down: string;
    attack: string;
  };
}

export interface HitResult {
  attacker: PlayerId;
  defender: PlayerId;
  valid: boolean;
  targetArea: BodyPart | null;
}
