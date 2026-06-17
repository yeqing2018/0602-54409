export type WeaponType = 'foil' | 'epee' | 'sabre';

export type PlayerId = 'player1' | 'player2';

export type GamePhase = 'select' | 'playing' | 'paused' | 'ended' | 'training';

export type BodyPart = 'head' | 'torso' | 'arms' | 'legs' | 'mask';

export type ParryResult = 'success' | 'fail' | null;

export type FootworkType = 'lunge' | 'flick' | 'cross' | 'advance' | 'retreat' | 'idle';

export type AIStyle = 'aggressive' | 'defensive' | 'balanced';

export type TrainingDrillType = 'lunge' | 'flick' | 'cross' | 'combo';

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
  isParrying: boolean;
  parryProgress: number;
  parryStartTime: number;
  parryCooldownEnd: number;
  canRiposte: boolean;
  riposteWindowEnd: number;
  footwork: FootworkType;
  footworkProgress: number;
  footworkStartTime: number;
  footworkVelocityX: number;
  footworkVelocityY: number;
  isAI: boolean;
  aiStyle?: AIStyle;
  comboCount: number;
  perfectParryCount: number;
  attackCount: number;
  hitCount: number;
}

export interface WeaponInfo {
  type: WeaponType;
  name: string;
  nameEn: string;
  description: string;
  targetAreas: BodyPart[];
  hasPriorityRule: boolean;
  simultaneousScoring: boolean;
  attackDuration: number;
  attackCooldown: number;
  parryDuration: number;
  parryCooldown: number;
  riposteWindow: number;
  hasSlashAttack: boolean;
  swordLength: number;
  damage: number;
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
  gameMode: 'versus' | 'ai' | 'training';
  trainingDrill?: TrainingDrill;
  matchStats?: MatchState;
}

export interface HitParticle {
  id: number;
  x: number;
  y: number;
  color: string;
  createdAt: number;
  type: 'hit' | 'parry' | 'riposte';
}

export interface KeyMapping {
  player1: {
    forward: string;
    backward: string;
    up: string;
    down: string;
    attack: string;
    parry: string;
    lunge: string;
  };
  player2: {
    forward: string;
    backward: string;
    up: string;
    down: string;
    attack: string;
    parry: string;
    lunge: string;
  };
}

export interface HitResult {
  attacker: PlayerId;
  defender: PlayerId;
  valid: boolean;
  targetArea: BodyPart | null;
  parried: boolean;
  isRiposte: boolean;
}

export interface TrainingDrill {
  type: TrainingDrillType;
  name: string;
  description: string;
  targets: TrainingTarget[];
  currentTargetIndex: number;
  score: number;
  combo: number;
  maxCombo: number;
  totalAttempts: number;
  successfulAttempts: number;
}

export interface TrainingTarget {
  footwork: FootworkType;
  direction: 'forward' | 'backward' | 'left' | 'right';
  timingWindow: number;
  points: number;
}

export interface MatchState {
  mode: 'single' | 'roundRobin' | 'knockout' | 'team';
  currentRound: number;
  totalRounds: number;
  player1Wins: number;
  player2Wins: number;
  bestOf: number;
}

export interface TacticalAnalysis {
  player1: PlayerStats;
  player2: PlayerStats;
  hitChart: HitRecord[];
}

export interface PlayerStats {
  totalAttacks: number;
  totalHits: number;
  hitRate: number;
  totalParries: number;
  successfulParries: number;
  parryRate: number;
  riposteCount: number;
  riposteHitRate: number;
  averageDistance: number[];
  preferredTarget: BodyPart | null;
}

export interface HitRecord {
  time: number;
  attacker: PlayerId;
  defender: PlayerId;
  valid: boolean;
  targetArea: BodyPart | null;
  type: 'attack' | 'riposte' | 'counter';
}
