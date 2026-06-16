<script setup lang="ts">
import { onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import GameArena from '@/components/GameArena.vue';
import { useGameEngine } from '@/composables/useGameEngine';

const router = useRouter();
const engine = useGameEngine();

const {
  gameState,
  formattedTime,
  currentWeaponInfo,
  priorityOwner,
  startGame,
  restartGame,
  resetGame,
  cleanup,
} = engine;

const handleRestart = () => {
  restartGame();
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
