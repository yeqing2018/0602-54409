<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import WeaponSelect from '@/components/WeaponSelect.vue';
import { useGameEngine } from '@/composables/useGameEngine';

const router = useRouter();
const { gameState, selectWeapon, startGame } = useGameEngine();

const selectedWeapon = computed(() => gameState.currentWeapon);

const handleStart = () => {
  startGame();
  router.push('/game');
};
</script>

<template>
  <WeaponSelect
    :selected-weapon="selectedWeapon"
    @select="selectWeapon"
    @start="handleStart"
  />
</template>
