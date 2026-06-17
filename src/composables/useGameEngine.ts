import { reactive, ref, computed, type Ref } from 'vue';
import type { GameState, PlayerId, WeaponType, HitResult, HitParticle, AIStyle, TrainingDrillType, TrainingDrill, FootworkType } from '@/types/game';
import {
  GAME,
  PLAYER_COLORS,
  INITIAL_POSITIONS,
  WEAPONS,
  FOOTWORK,
} from '@/utils/constants';
import { useFencerController } from './useFencerController';
import { useCollision } from './useCollision';
import { useGameRules } from './useGameRules';
import { useAI } from './useAI';

let instance: ReturnType<typeof createGameEngine> | null = null;

function createGameEngine() {
  const {
    initFencer,
    setupKeyboardListeners,
    removeKeyboardListeners,
    updateFencerMovement,
    updateFacing,
    triggerHitFlash,
    triggerParry,
    triggerRiposteWindow,
    startFootwork,
  } = useFencerController();

  const { checkSwordHit, resolveFencerCollision, getSwordTipPosition, getDistanceBetweenFencers, isInAttackRange } = useCollision();
  const { isValidTarget, resolveHit, checkWinner, shouldEnterOvertime, getParryTimingScore } = useGameRules();
  const { updateAI } = useAI();

  const gameState = reactive<GameState>({
    currentWeapon: 'foil',
    phase: 'select',
    fencers: {
      player1: initFencer(
        'player1',
        INITIAL_POSITIONS.player1.x,
        INITIAL_POSITIONS.player1.y,
        INITIAL_POSITIONS.player1.facing,
        PLAYER_COLORS.player1
      ),
      player2: initFencer(
        'player2',
        INITIAL_POSITIONS.player2.x,
        INITIAL_POSITIONS.player2.y,
        INITIAL_POSITIONS.player2.facing,
        PLAYER_COLORS.player2
      ),
    },
    timeRemaining: GAME.DURATION,
    winner: null,
    lastHitBy: null,
    simultaneousHit: false,
    isOvertime: false,
    hitParticles: [],
    gameMode: 'versus',
    trainingDrill: undefined,
  });

  const animationFrameId = ref<number | null>(null);
  const lastTime = ref<number>(0);
  const timerInterval = ref<ReturnType<typeof setInterval> | null>(null);
  const priorityOwner = ref<PlayerId | null>(null);
  const particleIdCounter = ref(0);
  const pauseAfterHit = ref(false);
  const hitPauseEndTime = ref(0);
  const aiStyle = ref<AIStyle>('balanced');

  const formattedTime = computed(() => {
    const minutes = Math.floor(gameState.timeRemaining / 60);
    const seconds = gameState.timeRemaining % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  });

  const currentWeaponInfo = computed(() => WEAPONS[gameState.currentWeapon]);

  const addHitParticle = (x: number, y: number, color: string, type: 'hit' | 'parry' | 'riposte' = 'hit') => {
    const particle: HitParticle = {
      id: particleIdCounter.value++,
      x,
      y,
      color,
      createdAt: performance.now(),
      type,
    };
    gameState.hitParticles.push(particle);
    setTimeout(() => {
      const idx = gameState.hitParticles.findIndex((p) => p.id === particle.id);
      if (idx > -1) gameState.hitParticles.splice(idx, 1);
    }, 2000);
  };

  const selectWeapon = (weapon: WeaponType) => {
    gameState.currentWeapon = weapon;
  };

  const setGameMode = (mode: 'versus' | 'ai' | 'training') => {
    gameState.gameMode = mode;
  };

  const setAIStyle = (style: AIStyle) => {
    aiStyle.value = style;
  };

  const startGame = (mode: 'versus' | 'ai' = 'versus') => {
    resetGame();
    gameState.gameMode = mode;
    gameState.phase = 'playing';

    if (mode === 'ai') {
      gameState.fencers.player2.isAI = true;
      gameState.fencers.player2.aiStyle = aiStyle.value;
    } else {
      gameState.fencers.player2.isAI = false;
    }

    setupKeyboardListeners();
    startTimer();
    startGameLoop();
  };

  const resetGame = () => {
    gameState.phase = 'select';
    gameState.timeRemaining = GAME.DURATION;
    gameState.winner = null;
    gameState.lastHitBy = null;
    gameState.simultaneousHit = false;
    gameState.isOvertime = false;
    gameState.hitParticles = [];
    gameState.gameMode = 'versus';
    gameState.trainingDrill = undefined;
    priorityOwner.value = null;
    pauseAfterHit.value = false;

    gameState.fencers.player1 = initFencer(
      'player1',
      INITIAL_POSITIONS.player1.x,
      INITIAL_POSITIONS.player1.y,
      INITIAL_POSITIONS.player1.facing,
      PLAYER_COLORS.player1
    );
    gameState.fencers.player2 = initFencer(
      'player2',
      INITIAL_POSITIONS.player2.x,
      INITIAL_POSITIONS.player2.y,
      INITIAL_POSITIONS.player2.facing,
      PLAYER_COLORS.player2
    );
  };

  const restartGame = () => {
    cleanup();
    resetGame();
    gameState.phase = 'playing';
    if (gameState.gameMode === 'ai') {
      gameState.fencers.player2.isAI = true;
      gameState.fencers.player2.aiStyle = aiStyle.value;
    }
    setupKeyboardListeners();
    startTimer();
    startGameLoop();
  };

  const resetPositions = () => {
    gameState.fencers.player1.x = INITIAL_POSITIONS.player1.x;
    gameState.fencers.player1.y = INITIAL_POSITIONS.player1.y;
    gameState.fencers.player1.facing = INITIAL_POSITIONS.player1.facing;
    gameState.fencers.player1.isAttacking = false;
    gameState.fencers.player1.attackProgress = 0;
    gameState.fencers.player1.isParrying = false;
    gameState.fencers.player1.parryProgress = 0;
    gameState.fencers.player1.footwork = 'idle';
    gameState.fencers.player1.footworkProgress = 0;
    gameState.fencers.player1.canRiposte = false;

    gameState.fencers.player2.x = INITIAL_POSITIONS.player2.x;
    gameState.fencers.player2.y = INITIAL_POSITIONS.player2.y;
    gameState.fencers.player2.facing = INITIAL_POSITIONS.player2.facing;
    gameState.fencers.player2.isAttacking = false;
    gameState.fencers.player2.attackProgress = 0;
    gameState.fencers.player2.isParrying = false;
    gameState.fencers.player2.parryProgress = 0;
    gameState.fencers.player2.footwork = 'idle';
    gameState.fencers.player2.footworkProgress = 0;
    gameState.fencers.player2.canRiposte = false;
  };

  const startTimer = () => {
    if (timerInterval.value) clearInterval(timerInterval.value);
    timerInterval.value = setInterval(() => {
      if (gameState.phase !== 'playing') return;
      if (gameState.timeRemaining > 0) {
        gameState.timeRemaining--;
        checkGameEnd();
      }
    }, 1000);
  };

  const stopTimer = () => {
    if (timerInterval.value) {
      clearInterval(timerInterval.value);
      timerInterval.value = null;
    }
  };

  const checkGameEnd = () => {
    const winner = checkWinner(
      gameState.fencers.player1.score,
      gameState.fencers.player2.score,
      gameState.timeRemaining,
      gameState.isOvertime,
      priorityOwner.value
    );

    if (winner) {
      gameState.winner = winner;
      gameState.phase = 'ended';
      stopTimer();
      stopGameLoop();
      removeKeyboardListeners();
      return;
    }

    if (
      shouldEnterOvertime(
        gameState.fencers.player1.score,
        gameState.fencers.player2.score,
        gameState.timeRemaining,
        gameState.isOvertime
      )
    ) {
      gameState.isOvertime = true;
      gameState.timeRemaining = GAME.OVERTIME_DURATION;
      if (!priorityOwner.value) {
        priorityOwner.value = Math.random() < 0.5 ? 'player1' : 'player2';
      }
    }
  };

  const processHits = (currentTime: number) => {
    if (pauseAfterHit.value) {
      if (currentTime >= hitPauseEndTime.value) {
        pauseAfterHit.value = false;
        resetPositions();
      }
      return;
    }

    const f1 = gameState.fencers.player1;
    const f2 = gameState.fencers.player2;

    const weapon = gameState.currentWeapon;
    const swordLength = WEAPONS[weapon].swordLength;

    const hitResult1 = checkSwordHit(f1, f2, swordLength);
    const hitResult2 = checkSwordHit(f2, f1, swordLength);

    let processedHit1: HitResult | null = null;
    let processedHit2: HitResult | null = null;

    if (hitResult1.hit) {
      processedHit1 = {
        attacker: 'player1',
        defender: 'player2',
        valid: isValidTarget(weapon, hitResult1.bodyPart),
        targetArea: hitResult1.bodyPart,
        parried: false,
        isRiposte: f1.canRiposte,
      };
    } else if (hitResult1.parried) {
      triggerRiposteWindow(f2, currentTime, weapon);
      const parryScore = getParryTimingScore(f2.parryProgress);
      if (parryScore >= 70) {
        f2.perfectParryCount++;
      }
      const tipPos = getSwordTipPosition(f1);
      addHitParticle(tipPos.x, tipPos.y, f2.color, 'parry');
    }

    if (hitResult2.hit) {
      processedHit2 = {
        attacker: 'player2',
        defender: 'player1',
        valid: isValidTarget(weapon, hitResult2.bodyPart),
        targetArea: hitResult2.bodyPart,
        parried: false,
        isRiposte: f2.canRiposte,
      };
    } else if (hitResult2.parried) {
      triggerRiposteWindow(f1, currentTime, weapon);
      const parryScore = getParryTimingScore(f1.parryProgress);
      if (parryScore >= 70) {
        f1.perfectParryCount++;
      }
      const tipPos = getSwordTipPosition(f2);
      addHitParticle(tipPos.x, tipPos.y, f1.color, 'parry');
    }

    if (processedHit1 || processedHit2) {
      const weaponInfo = WEAPONS[weapon];
      let effectivePriority: PlayerId | null = priorityOwner.value;

      if (weaponInfo.hasPriorityRule) {
        if (processedHit1 && !processedHit2 && !priorityOwner.value) {
          priorityOwner.value = 'player1';
          effectivePriority = 'player1';
        } else if (processedHit2 && !processedHit1 && !priorityOwner.value) {
          priorityOwner.value = 'player2';
          effectivePriority = 'player2';
        }
      }

      const result = resolveHit(weapon, processedHit1, processedHit2, effectivePriority);

      let scored = false;

      if (result.isSimultaneous && weaponInfo.simultaneousScoring) {
        if (processedHit1?.valid) {
          f1.score++;
          f1.hitCount++;
          scored = true;
        }
        if (processedHit2?.valid) {
          f2.score++;
          f2.hitCount++;
          scored = true;
        }
      } else if (result.scorer) {
        gameState.fencers[result.scorer].score++;
        gameState.fencers[result.scorer].hitCount++;
        scored = true;
        if (weaponInfo.hasPriorityRule) {
          priorityOwner.value = result.scorer;
        }
        if (result.isRiposte) {
          gameState.fencers[result.scorer].comboCount++;
        }
      }

      if (processedHit1?.valid) {
        triggerHitFlash(f2, currentTime);
        const tipPos = getSwordTipPosition(f1, swordLength);
        addHitParticle(tipPos.x, tipPos.y, f1.color, processedHit1.isRiposte ? 'riposte' : 'hit');
      }
      if (processedHit2?.valid) {
        triggerHitFlash(f1, currentTime);
        const tipPos = getSwordTipPosition(f2, swordLength);
        addHitParticle(tipPos.x, tipPos.y, f2.color, processedHit2.isRiposte ? 'riposte' : 'hit');
      }

      if (scored || (processedHit1 && processedHit2)) {
        pauseAfterHit.value = true;
        hitPauseEndTime.value = currentTime + 1000;
        gameState.simultaneousHit = result.isSimultaneous;
      }

      checkGameEnd();
    }
  };

  const gameLoop = (timestamp: number) => {
    if (gameState.phase !== 'playing') return;

    if (!lastTime.value) lastTime.value = timestamp;
    const deltaTime = timestamp - lastTime.value;
    lastTime.value = timestamp;

    if (!pauseAfterHit.value) {
      updateFencerMovement(gameState.fencers.player1, 'player1', deltaTime, timestamp, gameState.currentWeapon);

      if (gameState.fencers.player2.isAI) {
        updateAI(
          gameState.fencers.player2,
          gameState.fencers.player1,
          deltaTime,
          timestamp,
          gameState.currentWeapon,
          aiStyle.value
        );
      } else {
        updateFencerMovement(gameState.fencers.player2, 'player2', deltaTime, timestamp, gameState.currentWeapon);
      }

      updateFacing(gameState.fencers.player1, gameState.fencers.player2);
      resolveFencerCollision(gameState.fencers.player1, gameState.fencers.player2);
    }

    processHits(timestamp);

    gameState.fencers.player1.hasPriority = priorityOwner.value === 'player1';
    gameState.fencers.player2.hasPriority = priorityOwner.value === 'player2';

    animationFrameId.value = requestAnimationFrame(gameLoop);
  };

  const startGameLoop = () => {
    lastTime.value = 0;
    animationFrameId.value = requestAnimationFrame(gameLoop);
  };

  const stopGameLoop = () => {
    if (animationFrameId.value) {
      cancelAnimationFrame(animationFrameId.value);
      animationFrameId.value = null;
    }
  };

  const startTraining = (drillType: TrainingDrillType) => {
    resetGame();
    gameState.gameMode = 'training';
    gameState.phase = 'training';

    const drills: Record<TrainingDrillType, { name: string; description: string; targets: FootworkType[] }> = {
      lunge: {
        name: '弓步训练',
        description: '练习标准弓步动作，掌握距离感和节奏',
        targets: ['lunge', 'lunge', 'lunge', 'lunge', 'lunge'],
      },
      flick: {
        name: '弹跳步训练',
        description: '练习弹跳步，提高脚下灵活性',
        targets: ['flick', 'flick', 'flick', 'flick', 'flick'],
      },
      cross: {
        name: '交叉步训练',
        description: '练习交叉步，提升横向移动能力',
        targets: ['cross', 'cross', 'cross', 'cross', 'cross'],
      },
      combo: {
        name: '综合步法训练',
        description: '混合多种步法，模拟实战场景',
        targets: ['lunge', 'flick', 'cross', 'lunge', 'flick', 'cross', 'lunge', 'flick'],
      },
    };

    const drill = drills[drillType];
    gameState.trainingDrill = {
      type: drillType,
      name: drill.name,
      description: drill.description,
      targets: drill.targets.map((fw) => ({
        footwork: fw,
        direction: Math.random() > 0.5 ? 'forward' : 'backward' as 'forward' | 'backward',
        timingWindow: 2000,
        points: 100,
      })),
      currentTargetIndex: 0,
      score: 0,
      combo: 0,
      maxCombo: 0,
      totalAttempts: 0,
      successfulAttempts: 0,
    };

    gameState.fencers.player2.isAI = false;

    setupKeyboardListeners();
    startGameLoop();
  };

  const getTrainingStats = () => {
    if (!gameState.trainingDrill) return null;
    const drill = gameState.trainingDrill;
    const accuracy = drill.totalAttempts > 0
      ? Math.round((drill.successfulAttempts / drill.totalAttempts) * 100)
      : 0;
    return {
      score: drill.score,
      combo: drill.combo,
      maxCombo: drill.maxCombo,
      accuracy,
      totalAttempts: drill.totalAttempts,
      successfulAttempts: drill.successfulAttempts,
      currentTarget: drill.targets[drill.currentTargetIndex],
      progress: Math.round((drill.currentTargetIndex / drill.targets.length) * 100),
    };
  };

  const cleanup = () => {
    stopTimer();
    stopGameLoop();
    removeKeyboardListeners();
  };

  return {
    gameState,
    formattedTime,
    currentWeaponInfo,
    priorityOwner,
    aiStyle,
    selectWeapon,
    setGameMode,
    setAIStyle,
    startGame,
    restartGame,
    resetGame,
    startTraining,
    getTrainingStats,
    cleanup,
    getDistanceBetweenFencers,
    isInAttackRange,
  };
}

export function useGameEngine() {
  if (!instance) {
    instance = createGameEngine();
  }
  return instance as {
    gameState: GameState;
    formattedTime: ReturnType<typeof computed<string>>;
    currentWeaponInfo: ReturnType<typeof computed<typeof WEAPONS.foil>>;
    priorityOwner: Ref<PlayerId | null>;
    aiStyle: Ref<AIStyle>;
    selectWeapon: (weapon: WeaponType) => void;
    setGameMode: (mode: 'versus' | 'ai' | 'training') => void;
    setAIStyle: (style: AIStyle) => void;
    startGame: (mode?: 'versus' | 'ai') => void;
    restartGame: () => void;
    resetGame: () => void;
    startTraining: (drillType: TrainingDrillType) => void;
    getTrainingStats: () => ReturnType<typeof getTrainingStatsFn>;
    cleanup: () => void;
    getDistanceBetweenFencers: (f1: any, f2: any) => number;
    isInAttackRange: (attacker: any, defender: any, swordLength?: number) => boolean;
  };
}

function getTrainingStatsFn() { return null; }

export function resetGameEngine() {
  if (instance) {
    instance.cleanup();
    instance = null;
  }
}
