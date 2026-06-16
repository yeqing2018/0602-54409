<script setup lang="ts">import { computed } from 'vue';
import type { GameState, PlayerId } from '@/types/game';
import Fencer from './Fencer.vue';
import ScoreBoard from './ScoreBoard.vue';
import PriorityIndicator from './PriorityIndicator.vue';
import GameOver from './GameOver.vue';
import { PISTE, PLAYER_COLORS, GAME } from '@/utils/constants';
const props = defineProps<{
 gameState: GameState;
 formattedTime: string;
 currentWeaponName: string;
 priorityOwner: PlayerId | null;
}>();
const emit = defineEmits<{
 restart: [
 ];
 backToSelect: [
 ];
}>();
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
const p2BoundaryStyle = computed(() => ({
 right: `${100 - PISTE.MAX_X}%`,
 borderColor: PLAYER_COLORS.player2,
 boxShadow: `inset -4px 0 20px ${PLAYER_COLORS.player2}30`,
}));
const progressPercent = (score: number) => Math.min(100, (score / GAME.WIN_SCORE) * 100);
</script>

<template>
  <div class="w-full h-full flex flex-col bg-fencing-dark">
    <ScoreBoard
      :player1="gameState.fencers.player1"
      :player2="gameState.fencers.player2"
      :time="formattedTime"
      :weapon-name="currentWeaponName"
      :is-overtime="gameState.isOvertime"
    />

    <div class="w-full h-1.5 bg-slate-800/80 flex">
      <div
        class="h-full transition-all duration-500 ease-out"
        :style="{
          width: `${progressPercent(gameState.fencers.player1.score) / 2}%`,
          backgroundColor: PLAYER_COLORS.player1,
          boxShadow: `0 0 10px ${PLAYER_COLORS.player1}`,
        }"
      />
      <div class="flex-1" />
      <div
        class="h-full transition-all duration-500 ease-out"
        :style="{
          width: `${progressPercent(gameState.fencers.player2.score) / 2}%`,
          backgroundColor: PLAYER_COLORS.player2,
          boxShadow: `0 0 10px ${PLAYER_COLORS.player2}`,
        }"
      />
    </div>

    <div class="flex-1 p-6 flex flex-col">
      <div class="flex-1 piste-container perspective-piste" :style="pisteBackgroundStyle">
        <PriorityIndicator
          :weapon="gameState.currentWeapon"
          :priority-owner="priorityOwner"
        />

        <div
          v-if="gameState.simultaneousHit"
          class="absolute top-20 left-1/2 -translate-x-1/2 z-30 px-6 py-2 bg-fencing-gold text-fencing-dark font-bold rounded-lg shadow-2xl animate-pulse"
        >
          同时刺中 · DOUBLE TOUCH
        </div>

        <div class="absolute inset-0 flex flex-col">
          <div class="flex-none h-[15%] relative overflow-hidden">
            <div class="absolute inset-0 bg-gradient-to-b from-slate-950 to-transparent" />
            <div class="absolute bottom-0 left-0 right-0 h-full flex items-end justify-center opacity-20">
              <svg viewBox="0 0 1200 100" class="w-full h-full" preserveAspectRatio="none">
                <path
                  d="M0,100 L0,80 Q50,70 100,75 T200,70 T300,75 T400,68 T500,73 T600,65 T700,72 T800,68 T900,74 T1000,70 T1100,75 T1200,70 L1200,100 Z"
                  fill="#1e293b"
                />
                <path
                  d="M0,100 L0,90 Q60,85 120,88 T240,84 T360,87 T480,82 T600,86 T720,83 T840,88 T960,84 T1080,87 T1200,85 L1200,100 Z"
                  fill="#0f172a"
                />
              </svg>
            </div>
            <div class="absolute top-4 left-1/2 -translate-x-1/2 flex gap-40">
              <div class="w-32 h-16 bg-gradient-to-b from-yellow-400/30 via-yellow-500/10 to-transparent blur-2xl rounded-full" />
              <div class="w-32 h-16 bg-gradient-to-b from-yellow-400/30 via-yellow-500/10 to-transparent blur-2xl rounded-full" />
              <div class="w-32 h-16 bg-gradient-to-b from-yellow-400/30 via-yellow-500/10 to-transparent blur-2xl rounded-full" />
            </div>
          </div>

          <div class="flex-1 relative" :style="pisteFloorStyle">
            <div
              class="absolute top-0 bottom-0 border-l-2 border-dashed"
              :style="p1BoundaryStyle"
            />
            <div
              class="absolute top-0 bottom-0 border-r-2 border-dashed"
              :style="p2BoundaryStyle"
            />

            <div
              class="absolute top-0 bottom-0 left-1/2 border-l-2 border-fencing-gold/40"
              style="transform: translateX(-0.5px)"
            />

            <div class="absolute left-1/2 -translate-x-1/2 top-1/4 w-24 h-12 border-2 border-fencing-gold/30 rounded-lg" />
            <div class="absolute left-1/2 -translate-x-1/2 bottom-1/4 w-24 h-12 border-2 border-fencing-gold/30 rounded-lg" />

            <div
              class="absolute w-full"
              style="top: 30%; border-top: 1px dashed rgba(212, 175, 55, 0.15)"
            />
            <div
              class="absolute w-full"
              style="top: 70%; border-top: 1px dashed rgba(212, 175, 55, 0.15)"
            />

            <Fencer
              :fencer="gameState.fencers.player1"
              :weapon="gameState.currentWeapon"
            />
            <Fencer
              :fencer="gameState.fencers.player2"
              :weapon="gameState.currentWeapon"
            />

            <div
              v-for="particle in gameState.hitParticles"
              :key="particle.id"
              class="absolute w-4 h-4 rounded-full animate-particle-float pointer-events-none z-30"
              :style="{
                left: `${particle.x}%`,
                top: `${particle.y}%`,
                backgroundColor: particle.color,
                boxShadow: `0 0 20px ${particle.color}, 0 0 40px ${particle.color}80`,
                transform: 'translate(-50%, -50%)',
              }"
            />
          </div>

          <div class="flex-none h-[10%] relative">
            <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 to-transparent" />
            <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-fencing-gold/30 to-transparent" />
          </div>
        </div>
      </div>

      <div class="mt-4 flex items-center justify-between px-4">
        <div class="flex items-center gap-3 px-4 py-2 rounded-lg bg-slate-900/60 border border-slate-700/50">
          <div
            class="w-6 h-6 rounded-full flex items-center justify-center border-2"
            style="border-color: #dc2626"
          >
            <span class="font-cinzel font-black text-xs" style="color: #dc2626">1</span>
          </div>
          <span class="text-xs text-slate-400 font-mono">
            <kbd class="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">W</kbd>
            <kbd class="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">A</kbd>
            <kbd class="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">S</kbd>
            <kbd class="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">D</kbd>
            移动 ·
            <kbd class="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">SPACE</kbd>
            出剑
          </span>
        </div>

        <div class="text-xs text-slate-500 font-cinzel tracking-wider">
          先到 {{ GAME.WIN_SCORE }} 分者获胜
        </div>

        <div class="flex items-center gap-3 px-4 py-2 rounded-lg bg-slate-900/60 border border-slate-700/50">
          <span class="text-xs text-slate-400 font-mono">
            <kbd class="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">↑</kbd>
            <kbd class="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">←</kbd>
            <kbd class="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">↓</kbd>
            <kbd class="px-1.5 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">→</kbd>
            移动 ·
            <kbd class="px-2 py-0.5 bg-slate-800 rounded border border-slate-700 text-[10px]">ENTER</kbd>
            出剑
          </span>
          <div
            class="w-6 h-6 rounded-full flex items-center justify-center border-2"
            style="border-color: #2563eb"
          >
            <span class="font-cinzel font-black text-xs" style="color: #2563eb">2</span>
          </div>
        </div>
      </div>
    </div>

    <GameOver
      v-if="gameState.phase === 'ended' && gameState.winner"
      :winner="gameState.winner"
      :player1="gameState.fencers.player1"
      :player2="gameState.fencers.player2"
      @restart="emit('restart')"
      @back-to-select="emit('backToSelect')"
    />
  </div>
</template>
