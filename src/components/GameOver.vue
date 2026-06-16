<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { PlayerId, FencerState } from '@/types/game';
import { PLAYER_NAMES, PLAYER_COLORS } from '@/utils/constants';

const props = defineProps<{
  winner: PlayerId;
  player1: FencerState;
  player2: FencerState;
}>();

const emit = defineEmits<{
  restart: [];
  backToSelect: [];
}>();

const winnerInfo = computed(() => ({
  name: PLAYER_NAMES[props.winner],
  color: PLAYER_COLORS[props.winner],
  score: props.winner === 'player1' ? props.player1.score : props.player2.score,
  opponent: props.winner === 'player1' ? props.player2.score : props.player1.score,
}));

const particles = ref<Array<{ id: number; x: number; y: number; color: string; delay: number }>>([]);

onMounted(() => {
  for (let i = 0; i < 50; i++) {
    particles.value.push({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      color: i % 2 === 0 ? winnerInfo.value.color : '#d4af37',
      delay: Math.random() * 2,
    });
  }
});
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        v-for="p in particles"
        :key="p.id"
        class="absolute w-2 h-2 rounded-full animate-particle-float"
        :style="{
          left: `${p.x}%`,
          top: `${p.y}%`,
          backgroundColor: p.color,
          animationDelay: `${p.delay}s`,
          boxShadow: `0 0 10px ${p.color}`,
        }"
      />
    </div>

    <div
      class="relative z-10 max-w-2xl w-full mx-6 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl border-2 shadow-2xl overflow-hidden"
      :style="{ borderColor: `${winnerInfo.color}50` }"
    >
      <div
        class="absolute top-0 left-0 right-0 h-2"
        :style="{ backgroundColor: winnerInfo.color }"
      />

      <div class="p-12 text-center">
        <div class="mb-6">
          <span class="inline-block px-6 py-2 rounded-full bg-fencing-gold/20 border border-fencing-gold/40 text-fencing-gold font-cinzel font-bold tracking-widest text-sm animate-pulse">
            🏆 VICTORY · 胜利
          </span>
        </div>

        <div class="mb-8">
          <div
            class="w-32 h-32 mx-auto mb-6 rounded-full flex items-center justify-center border-8 shadow-2xl animate-pulse"
            :style="{
              borderColor: winnerInfo.color,
              boxShadow: `0 0 60px ${winnerInfo.color}60`,
            }"
          >
            <span class="font-cinzel font-black text-6xl" :style="{ color: winnerInfo.color }">
              {{ winner === 'player1' ? 'P1' : 'P2' }}
            </span>
          </div>

          <h2
            class="font-cinzel text-6xl font-black mb-3"
            :style="{ color: winnerInfo.color, textShadow: `0 0 40px ${winnerInfo.color}60` }"
          >
            {{ winnerInfo.name }}获胜！
          </h2>
          <p class="text-2xl text-slate-400 font-cinzel tracking-wider">
            {{ winnerInfo.name.toUpperCase() }} WINS!
          </p>
        </div>

        <div class="mb-10">
          <div class="inline-flex items-center gap-8 px-10 py-6 bg-slate-950/60 rounded-2xl border border-slate-700/50">
            <div class="text-center">
              <p class="text-xs text-slate-500 uppercase tracking-wider mb-2">{{ PLAYER_NAMES.player1 }}</p>
              <p
                class="font-orbitron font-black text-7xl tabular-nums"
                style="color: #dc2626"
              >
                {{ player1.score }}
              </p>
            </div>

            <div class="flex flex-col items-center">
              <div class="text-slate-500 font-cinzel font-bold text-2xl mb-2">VS</div>
              <div class="text-xs text-slate-600 uppercase tracking-wider">最终比分</div>
            </div>

            <div class="text-center">
              <p class="text-xs text-slate-500 uppercase tracking-wider mb-2">{{ PLAYER_NAMES.player2 }}</p>
              <p
                class="font-orbitron font-black text-7xl tabular-nums"
                style="color: #2563eb"
              >
                {{ player2.score }}
              </p>
            </div>
          </div>
        </div>

        <div class="flex items-center justify-center gap-4">
          <button
            class="px-10 py-4 bg-gradient-to-r from-slate-700 to-slate-600 text-white font-cinzel font-bold rounded-xl shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 border border-slate-500/50"
            @click="emit('backToSelect')"
          >
            返回武器选择
          </button>
          <button
            class="px-10 py-4 btn-gold font-cinzel tracking-wider"
            @click="emit('restart')"
          >
            ⚔ 再来一局
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
