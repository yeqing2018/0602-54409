<script setup lang="ts">
import { onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import GameArena from '@/components/GameArena.vue';
import { useGameEngine } from '@/composables/useGameEngine';
import { INITIAL_POSITIONS, GAME } from '@/utils/constants';

const router = useRouter();
const engine = useGameEngine();

const {
  gameState,
  formattedTime,
  currentWeaponInfo,
  priorityOwner,
  startGame,
  resetGame,
  cleanup,
} = engine;

const handleRestart = () => {
  gameState.phase = 'playing';
  gameState.winner = null;
  gameState.timeRemaining = GAME.DURATION;
  gameState.isOvertime = false;
  gameState.fencers.player1.score = 0;
  gameState.fencers.player2.score = 0;
  gameState.fencers.player1.x = INITIAL_POSITIONS.player1.x;
  gameState.fencers.player1.y = INITIAL_POSITIONS.player1.y;
  gameState.fencers.player1.facing = INITIAL_POSITIONS.player1.facing;
  gameState.fencers.player2.x = INITIAL_POSITIONS.player2.x;
  gameState.fencers.player2.y = INITIAL_POSITIONS.player2.y;
  gameState.fencers.player2.facing = INITIAL_POSITIONS.player2.facing;
  priorityOwner.value = null;
};

const handleBackToSelect = () => {
  cleanup();
  resetGame();
  router.push('/');
};

onUnmounted(() => {
  cleanup();
});
</script>

<template>
  <GameArena
    :game-state="gameState"
    :formatted-time="formattedTime"
    :current-weapon-name="currentWeaponInfo.name"
    :priority-owner="priorityOwner"
    @restart="handleRestart"
    @back-to-select="handleBackToSelect"
  />
</template>
