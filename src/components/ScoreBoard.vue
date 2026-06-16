<script setup lang="ts">
import { computed } from 'vue';
import type { FencerState } from '@/types/game';
import { PLAYER_NAMES, GAME } from '@/utils/constants';

const props = defineProps<{
  player1: FencerState;
  player2: FencerState;
  time: string;
  weaponName: string;
  isOvertime: boolean;
}>();

const p1ScoreAnim = computed(() => (props.player1.isHit || props.player1.score ? 'animate-score-pop' : ''));
const p2ScoreAnim = computed(() => (props.player2.isHit || props.player2.score ? 'animate-score-pop' : ''));
</script>

<template>
  <div class="w-full bg-gradient-to-r from-slate-900/95 via-slate-800/95 to-slate-900/95 backdrop-blur-sm border-b-2 border-fencing-gold/40 shadow-lg">
    <div class="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-4">
      <div class="flex items-center gap-4 flex-1">
        <div class="relative">
          <div
            class="w-14 h-14 rounded-full flex items-center justify-center border-4 shadow-lg"
            :style="{ borderColor: player1.color, boxShadow: `0 0 20px ${player1.color}40` }"
          >
            <span class="font-cinzel font-black text-2xl" :style="{ color: player1.color }">P1</span>
          </div>
          <div
            v-if="player1.hasPriority"
            class="absolute -top-1 -right-1 w-5 h-5 rounded-full animate-priority-pulse border-2 border-white"
            :style="{ backgroundColor: player1.color, color: player1.color }"
          />
        </div>
        <div class="flex flex-col">
          <span class="font-cinzel text-lg font-bold" :style="{ color: player1.color }">
            {{ PLAYER_NAMES.player1 }}
          </span>
          <span class="text-xs text-slate-400 font-mono">WASD + SPACE</span>
        </div>
        <div class="ml-auto">
          <div
            class="score-display leading-none transition-colors duration-200"
            :class="p1ScoreAnim"
            :style="{ color: player1.color, textShadow: `0 0 30px ${player1.color}50` }"
            :key="player1.score"
          >
            {{ player1.score.toString().padStart(2, '0') }}
          </div>
        </div>
      </div>

      <div class="flex flex-col items-center px-8 border-x border-slate-700/50">
        <div
          class="time-display"
          :class="{ 'text-red-500': !isOvertime && parseInt(time.split(':')[0]) === 0 && parseInt(time.split(':')[1]) <= 30 }"
        >
          {{ time }}
        </div>
        <div v-if="isOvertime" class="text-xs text-yellow-400 font-bold animate-pulse mt-1">
          加时赛 · 突然死亡
        </div>
        <div class="mt-1 text-xs text-slate-400 flex items-center gap-2">
          <span class="inline-block w-2 h-2 rounded-full bg-fencing-gold" />
          <span class="font-cinzel font-semibold">{{ weaponName }}</span>
          <span class="text-slate-600">|</span>
          <span class="text-slate-500">先到 {{ GAME.WIN_SCORE }} 分</span>
        </div>
      </div>

      <div class="flex items-center gap-4 flex-1 justify-end">
        <div>
          <div
            class="score-display leading-none text-right transition-colors duration-200"
            :class="p2ScoreAnim"
            :style="{ color: player2.color, textShadow: `0 0 30px ${player2.color}50` }"
            :key="player2.score"
          >
            {{ player2.score.toString().padStart(2, '0') }}
          </div>
        </div>
        <div class="flex flex-col items-end">
          <span class="font-cinzel text-lg font-bold" :style="{ color: player2.color }">
            {{ PLAYER_NAMES.player2 }}
          </span>
          <span class="text-xs text-slate-400 font-mono">方向键 + ENTER</span>
        </div>
        <div class="relative">
          <div
            class="w-14 h-14 rounded-full flex items-center justify-center border-4 shadow-lg"
            :style="{ borderColor: player2.color, boxShadow: `0 0 20px ${player2.color}40` }"
          >
            <span class="font-cinzel font-black text-2xl" :style="{ color: player2.color }">P2</span>
          </div>
          <div
            v-if="player2.hasPriority"
            class="absolute -top-1 -right-1 w-5 h-5 rounded-full animate-priority-pulse border-2 border-white"
            :style="{ backgroundColor: player2.color, color: player2.color }"
          />
        </div>
      </div>
    </div>
  </div>
</template>
