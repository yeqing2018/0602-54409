<script setup lang="ts">
import { onUnmounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import TrainingArena from '@/components/TrainingArena.vue';
import { useGameEngine } from '@/composables/useGameEngine';

const router = useRouter();
const engine = useGameEngine();

const {
  gameState,
  currentWeaponInfo,
  cleanup,
  startTraining,
} = engine;

const trainingDrill = computed(() => gameState.trainingDrill || null);

const handleBack = () => {
  cleanup();
  router.push('/');
};

const handleRestart = () => {
  if (gameState.trainingDrill) {
    startTraining(gameState.trainingDrill.type);
  }
};

onUnmounted(() => {
  cleanup();
});
</script>

<template>
  <TrainingArena
    :game-state="gameState"
    :training-drill="trainingDrill"
    :current-weapon-name="currentWeaponInfo.name"
    @back="handleBack"
    @restart="handleRestart"
  />
</template>
