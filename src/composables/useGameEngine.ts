import { reactive, ref, computed, type Ref } from 'vue';
import type { GameState, PlayerId, WeaponType, HitResult, HitParticle } from '@/types/game';
import {
  GAME,
  PLAYER_COLORS,
  INITIAL_POSITIONS,
  WEAPONS,
} from '@/utils/constants';
import { useFencerController } from './useFencerController';
import { useCollision } from './useCollision';
import { useGameRules } from './useGameRules';

let instance: ReturnType<typeof createGameEngine> | null = null;

function createGameEngine() {
  const {
    initFencer,
    setupKeyboardListeners,
    removeKeyboardListeners,
    updateFencerMovement,
    updateFacing,
    triggerHitFlash,
  } = useFencerController();

  const { checkSwordHit, resolveFencerCollision, getSwordTipPosition } = useCollision();
  const { isValidTarget, resolveHit, checkWinner, shouldEnterOvertime } = useGameRules();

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
  });

  const animationFrameId = ref<number | null>(null);
  const lastTime = ref<number>(0);
  const timerInterval = ref<ReturnType<typeof setInterval> | null>(null);
  const priorityOwner = ref<PlayerId | null>(null);
  const particleIdCounter = ref(0);
  const pauseAfterHit = ref(false);
  const hitPauseEndTime = ref(0);

  const formattedTime = computed(() => {
    const minutes = Math.floor(gameState.timeRemaining / 60);
    const seconds = gameState.timeRemaining % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  });

  const currentWeaponInfo = computed(() => WEAPONS[gameState.currentWeapon]);

  const addHitParticle = (x: number, y: number, color: string) => {
    const particle: HitParticle = {
      id: particleIdCounter.value++,
      x,
      y,
      color,
      createdAt: performance.now(),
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

  const startGame = () => {
    resetGame();
    gameState.phase = 'playing';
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

  const resetPositions = () => {
    gameState.fencers.player1.x = INITIAL_POSITIONS.player1.x;
    gameState.fencers.player1.y = INITIAL_POSITIONS.player1.y;
    gameState.fencers.player1.facing = INITIAL_POSITIONS.player1.facing;
    gameState.fencers.player1.isAttacking = false;
    gameState.fencers.player1.attackProgress = 0;

    gameState.fencers.player2.x = INITIAL_POSITIONS.player2.x;
    gameState.fencers.player2.y = INITIAL_POSITIONS.player2.y;
    gameState.fencers.player2.facing = INITIAL_POSITIONS.player2.facing;
    gameState.fencers.player2.isAttacking = false;
    gameState.fencers.player2.attackProgress = 0;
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

    const hitResult1 = checkSwordHit(f1, f2);
    const hitResult2 = checkSwordHit(f2, f1);

    const weapon = gameState.currentWeapon;

    let processedHit1: HitResult | null = null;
    let processedHit2: HitResult | null = null;

    if (hitResult1.hit) {
      processedHit1 = {
        attacker: 'player1',
        defender: 'player2',
        valid: isValidTarget(weapon, hitResult1.bodyPart),
        targetArea: hitResult1.bodyPart,
      };
    }

    if (hitResult2.hit) {
      processedHit2 = {
        attacker: 'player2',
        defender: 'player1',
        valid: isValidTarget(weapon, hitResult2.bodyPart),
        targetArea: hitResult2.bodyPart,
      };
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
          scored = true;
        }
        if (processedHit2?.valid) {
          f2.score++;
          scored = true;
        }
      } else if (result.scorer) {
        gameState.fencers[result.scorer].score++;
        scored = true;
        if (weaponInfo.hasPriorityRule) {
          priorityOwner.value = result.scorer;
        }
      }

      if (processedHit1?.valid) {
        triggerHitFlash(f2, currentTime);
        const tipPos = getSwordTipPosition(f1);
        addHitParticle(tipPos.x, tipPos.y, f1.color);
      }
      if (processedHit2?.valid) {
        triggerHitFlash(f1, currentTime);
        const tipPos = getSwordTipPosition(f2);
        addHitParticle(tipPos.x, tipPos.y, f2.color);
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
      updateFencerMovement(gameState.fencers.player1, 'player1', deltaTime, timestamp);
      updateFencerMovement(gameState.fencers.player2, 'player2', deltaTime, timestamp);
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

  const restartGame = () => {
    cleanup();
    resetGame();
    gameState.phase = 'playing';
    setupKeyboardListeners();
    startTimer();
    startGameLoop();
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
    selectWeapon,
    startGame,
    restartGame,
    resetGame,
    cleanup,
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
    selectWeapon: (weapon: WeaponType) => void;
    startGame: () => void;
    restartGame: () => void;
    resetGame: () => void;
    cleanup: () => void;
  };
}

export function resetGameEngine() {
  if (instance) {
    instance.cleanup();
    instance = null;
  }
}
