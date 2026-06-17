<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import WeaponSelect from '@/components/WeaponSelect.vue';
import { useGameEngine } from '@/composables/useGameEngine';
import type { TrainingDrillType } from '@/types/game';

const router = useRouter();
const { gameState, selectWeapon, startGame, setAIStyle, startTraining } = useGameEngine();

const selectedWeapon = computed(() => gameState.currentWeapon);

const handleStart = (mode: 'versus' | 'ai' | 'training', drillType?: TrainingDrillType) => {
  if (mode === 'training' && drillType) {
    startTraining(drillType);
    router.push('/training');
  } else {
    startGame(mode as 'versus' | 'ai');
    router.push('/game');
  }
};
</script>

<template>
  <WeaponSelect
    :selected-weapon="selectedWeapon"
    @select="selectWeapon"
    @start="handleStart"
  />
</template>
