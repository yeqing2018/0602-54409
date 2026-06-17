<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted, watch } from 'vue';
import type { GameState, PlayerId, TrainingDrill, FootworkType } from '@/types/game';
import Fencer from './Fencer.vue';
import { PISTE, PLAYER_COLORS, FOOTWORK } from '@/utils/constants';

const props = defineProps<{
  gameState: GameState;
  trainingDrill: TrainingDrill | null;
  currentWeaponName: string;
}>();

const emit = defineEmits<{
  back: [];
  restart: [];
}>();

const targetPosition = ref({ x: 50, y: 50 });
const targetVisible = ref(false);
const targetFootwork = ref<FootworkType>('lunge');
const targetDirection = ref<'forward' | 'backward'>('forward');
const targetTimer = ref<number | null>(null);
const scorePopup = ref<{ score: number; x: number; y: number; text: string } | null>(null);

const pisteBackgroundStyle = computed(() => ({
  background: `
 linear-gradient(180deg, rgba(10, 22, 40, 0.95) 0%, rgba(30, 41, 59, 0.9) 100%),
 repeating-linear-gradient(
 90deg,
 #8B4513 0px,
 #A0522D 2px,
 #8B4513 4px,
 #6B3410 6px
 )
 `,
}));

const pisteFloorStyle = computed(() => ({
  background: `
 linear-gradient(180deg,
 transparent 0%,
 rgba(139, 69, 19, 0.1) 20%,
 rgba(139, 69, 19, 0.3) 50%,
 rgba(139, 69, 19, 0.5) 80%,
 rgba(139, 69, 19, 0.7) 100%
 )
 `,
}));

const p1BoundaryStyle = computed(() => ({
  left: `${PISTE.MIN_X}%`,
  borderColor: PLAYER_COLORS.player1,
  boxShadow: `inset 4px 0 20px ${PLAYER_COLORS.player1}30`,
}));

const targetStyle = computed(() => {
  if (!targetVisible.value) return {};
  const dir = targetDirection.value === 'forward' ? 1 : -1;
  const offset = targetFootwork.value === 'lunge' ? FOOTWORK.LUNGE_DISTANCE * 0.6
    : targetFootwork.value === 'flick' ? FOOTWORK.FLICK_DISTANCE
    : FOOTWORK.CROSS_DISTANCE * 0.5;
  return {
    left: `${50 + dir * offset}%`,
    top: '50%',
  };
});

const footworkName = (type: FootworkType): string => {
  const names: Record<FootworkType, string> = {
    lunge: '弓步',
    flick: '弹跳步',
    cross: '交叉步',
    advance: '前进',
    retreat: '后退',
    idle: '待命',
  };
  return names[type];
};

const showNextTarget = () => {
  if (!props.trainingDrill) return;

  const drill = props.trainingDrill;
  if (drill.currentTargetIndex >= drill.targets.length) {
    return;
  }

  const target = drill.targets[drill.currentTargetIndex];
  targetFootwork.value = target.footwork;
  targetDirection.value = target.direction;
  targetVisible.value = true;

  if (targetTimer.value) {
    clearTimeout(targetTimer.value);
  }

  targetTimer.value = window.setTimeout(() => {
    if (targetVisible.value) {
      missTarget();
    }
  }, target.timingWindow);
};

const hitTarget = (score: number, isPerfect: boolean) => {
  if (!props.trainingDrill) return;

  targetVisible.value = false;
  if (targetTimer.value) {
    clearTimeout(targetTimer.value);
    targetTimer.value = null;
  }

  const drill = props.trainingDrill;
  drill.score += score;
  drill.combo++;
  drill.maxCombo = Math.max(drill.maxCombo, drill.combo);
  drill.successfulAttempts++;
  drill.totalAttempts++;

  const bonusMultiplier = 1 + drill.combo * 0.1;
  const finalScore = Math.round(score * bonusMultiplier);
  drill.score += finalScore - score;

  scorePopup.value = {
    score: finalScore,
    x: 50,
    y: 40,
    text: isPerfect ? 'PERFECT!' : 'GOOD!',
  };

  setTimeout(() => {
    scorePopup.value = null;
  }, 800);

  drill.currentTargetIndex++;

  if (drill.currentTargetIndex < drill.targets.length) {
    setTimeout(() => {
      showNextTarget();
    }, 600);
  }
};

const missTarget = () => {
  if (!props.trainingDrill) return;

  targetVisible.value = false;
  if (targetTimer.value) {
    clearTimeout(targetTimer.value);
    targetTimer.value = null;
  }

  const drill = props.trainingDrill;
  drill.combo = 0;
  drill.totalAttempts++;

  scorePopup.value = {
    score: 0,
    x: 50,
    y: 40,
    text: 'MISS!',
  };

  setTimeout(() => {
    scorePopup.value = null;
  }, 800);

  drill.currentTargetIndex++;

  if (drill.currentTargetIndex < drill.targets.length) {
    setTimeout(() => {
      showNextTarget();
    }, 800);
  }
};

const checkFootworkMatch = () => {
  if (!props.trainingDrill || !targetVisible.value) return false;
  const fencer = props.gameState.fencers.player1;
  if (fencer.footwork === targetFootwork.value && fencer.footworkProgress > 0.3 && fencer.footworkProgress < 0.7) {
    const isPerfect = fencer.footworkProgress > 0.4 && fencer.footworkProgress < 0.6;
    hitTarget(isPerfect ? 150 : 100, isPerfect);
    return true;
  }
  return false;
};

let animationFrame: number | null = null;

const gameLoop = () => {
  if (props.gameState.phase !== 'training') return;
  checkFootworkMatch();
  animationFrame = requestAnimationFrame(gameLoop);
};

watch(() => props.trainingDrill, (newDrill) => {
  if (newDrill && newDrill.currentTargetIndex === 0) {
    setTimeout(() => {
      showNextTarget();
    }, 1000);
  }
}, { immediate: true });

onMounted(() => {
  if (props.gameState.phase === 'training') {
    animationFrame = requestAnimationFrame(gameLoop);
  }
});

onUnmounted(() => {
  if (targetTimer.value) {
    clearTimeout(targetTimer.value);
  }
  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
  }
});

const progressPercent = computed(() => {
  if (!props.trainingDrill) return 0;
  return (props.trainingDrill.currentTargetIndex / props.trainingDrill.targets.length) * 100;
});

const isTrainingComplete = computed(() => {
  if (!props.trainingDrill) return false;
  return props.trainingDrill.currentTargetIndex >= props.trainingDrill.targets.length;
});

const accuracyPercent = computed(() => {
  if (!props.trainingDrill || props.trainingDrill.totalAttempts === 0) return 0;
  return Math.round((props.trainingDrill.successfulAttempts / props.trainingDrill.totalAttempts) * 100);
});
</script>

<template>
  <div class="w-full h-full flex flex-col bg-fencing-dark">
    <div class="flex items-center justify-between px-6 py-3 bg-slate-900/80 border-b border-slate-700/50">
      <div class="flex items-center gap-4">
        <button
          class="px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg transition-colors"
          @click="emit('back')"
        >
          ← 返回
        </button>
        <div>
          <span class="text-fencing-gold font-cinzel font-bold">{{ trainingDrill?.name }}</span>
          <span class="text-slate-500 text-sm ml-3">{{ currentWeaponName }}</span>
        </div>
      </div>

      <div class="flex items-center gap-6">
        <div class="text-center">
          <div class="text-2xl font-bold text-fencing-gold font-cinzel">{{ trainingDrill?.score || 0 }}</div>
          <div class="text-xs text-slate-500">得分</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-yellow-400 font-cinzel">{{ trainingDrill?.combo || 0 }}x</div>
          <div class="text-xs text-slate-500">连击</div>
        </div>
        <div class="text-center">
          <div class="text-2xl font-bold text-green-400 font-cinzel">{{ accuracyPercent }}%</div>
          <div class="text-xs text-slate-500">准确率</div>
        </div>
      </div>
    </div>

    <div class="w-full h-2 bg-slate-800">
      <div
        class="h-full bg-gradient-to-r from-fencing-gold to-yellow-400 transition-all duration-300"
        :style="{ width: `${progressPercent}%` }"
      />
    </div>

    <div class="flex-1 p-6 flex flex-col">
      <div class="flex-1 piste-container perspective-piste relative" :style="pisteBackgroundStyle">
        <div class="absolute inset-0 flex flex-col">
          <div class="flex-none h-[15%] relative overflow-hidden">
            <div class="absolute inset-0 bg-gradient-to-b from-slate-950 to-transparent" />
          </div>

          <div class="flex-1 relative" :style="pisteFloorStyle">
            <div
              class="absolute top-0 bottom-0 border-l-2 border-dashed"
              :style="p1BoundaryStyle"
            />

            <div
              class="absolute top-0 bottom-0 left-1/2 border-l-2 border-fencing-gold/40"
              style="transform: translateX(-0.5px)"
            />

            <Fencer
              :fencer="gameState.fencers.player1"
              :weapon="gameState.currentWeapon"
            />

            <div
              v-if="targetVisible"
              class="absolute z-20 -translate-x-1/2 -translate-y-1/2"
              :style="targetStyle"
            >
              <div class="relative">
                <div class="w-16 h-16 rounded-full border-4 border-fencing-gold animate-pulse" />
                <div class="absolute inset-2 rounded-full border-2 border-fencing-gold/50" />
                <div class="absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap">
                  <span class="px-2 py-1 bg-fencing-gold text-fencing-dark text-xs font-bold rounded">
                    {{ footworkName(targetFootwork) }}
                    <span class="ml-1 opacity-80">({{ targetDirection === 'forward' ? '前' : '后' }})</span>
                  </span>
                </div>
              </div>
            </div>

            <div
              v-if="scorePopup"
              class="absolute z-30 -translate-x-1/2 -translate-y-1/2 animate-bounce"
              :style="{ left: `${scorePopup.x}%`, top: `${scorePopup.y}%` }"
            >
              <div class="text-center">
                <div class="text-3xl font-black font-cinzel" :class="{
                  'text-yellow-300': scorePopup.text === 'PERFECT!',
                  'text-green-400': scorePopup.text === 'GOOD!',
                  'text-red-500': scorePopup.text === 'MISS!',
                }">
                  {{ scorePopup.text }}
                </div>
                <div v-if="scorePopup.score > 0" class="text-xl font-bold text-fencing-gold font-cinzel">
                  +{{ scorePopup.score }}
                </div>
              </div>
            </div>

            <div
              v-if="isTrainingComplete"
              class="absolute inset-0 z-40 bg-black/80 flex items-center justify-center"
            >
              <div class="text-center">
                <h2 class="text-5xl font-black font-cinzel text-fencing-gold mb-6 animate-pulse">
                  训练完成！
                </h2>
                <div class="grid grid-cols-3 gap-8 mb-8">
                  <div>
                    <div class="text-4xl font-bold text-white font-cinzel">{{ trainingDrill?.score }}</div>
                    <div class="text-slate-400 text-sm">总得分</div>
                  </div>
                  <div>
                    <div class="text-4xl font-bold text-yellow-400 font-cinzel">{{ trainingDrill?.maxCombo }}x</div>
                    <div class="text-slate-400 text-sm">最高连击</div>
                  </div>
                  <div>
                    <div class="text-4xl font-bold text-green-400 font-cinzel">{{ accuracyPercent }}%</div>
                    <div class="text-slate-400 text-sm">准确率</div>
                  </div>
                </div>
                <div class="flex gap-4 justify-center">
                  <button
                    class="px-8 py-3 bg-fencing-gold text-fencing-dark font-bold rounded-xl hover:bg-yellow-400 transition-colors font-cinzel tracking-wider"
                    @click="emit('restart')"
                  >
                    再来一次
                  </button>
                  <button
                    class="px-8 py-3 bg-slate-700 text-white font-bold rounded-xl hover:bg-slate-600 transition-colors font-cinzel tracking-wider"
                    @click="emit('back')"
                  >
                    返回选择
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="flex-none h-[10%] relative">
            <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 to-transparent" />
          </div>
        </div>
      </div>

      <div class="mt-4 flex items-center justify-center gap-6">
        <div class="flex items-center gap-3 px-4 py-2 rounded-lg bg-slate-900/60 border border-slate-700/50">
          <div
            class="w-6 h-6 rounded-full flex items-center justify-center border-2"
            style="border-color: #dc2626"
          >
            <span class="font-cinzel font-black text-xs" style="color: #dc2626">P1</span>
          </div>
          <span class="text-xs text-slate-400 font-mono">
            <kbd class="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">W</kbd>
            <kbd class="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">A</kbd>
            <kbd class="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">S</kbd>
            <kbd class="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">D</kbd>
            移动 ·
            <kbd class="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">E</kbd>
            弓步
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
