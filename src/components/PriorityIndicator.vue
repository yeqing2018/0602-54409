<script setup lang="ts">
import type { PlayerId, WeaponType } from '@/types/game';
import { WEAPONS, PLAYER_NAMES, PLAYER_COLORS } from '@/utils/constants';

const props = defineProps<{
  weapon: WeaponType;
  priorityOwner: PlayerId | null;
}>();

const weaponInfo = WEAPONS[props.weapon];
</script>

<template>
  <div
    v-if="weaponInfo.hasPriorityRule"
    class="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-slate-900/90 backdrop-blur-sm rounded-lg border border-fencing-gold/30 px-4 py-2 shadow-lg"
  >
    <div class="flex items-center gap-3">
      <div class="flex flex-col items-center text-xs">
        <span class="text-slate-400">优先权</span>
        <span class="font-cinzel font-bold text-fencing-gold text-sm">RIGHT OF WAY</span>
      </div>
      <div class="h-8 w-px bg-slate-700" />
      <div class="flex items-center gap-4">
        <div
          class="px-3 py-1 rounded-md border transition-all duration-300"
          :class="[
            priorityOwner === 'player1'
              ? 'border-fencing-gold bg-fencing-gold/10 animate-priority-pulse'
              : 'border-slate-700',
          ]"
          :style="priorityOwner === 'player1' ? { color: PLAYER_COLORS.player1 } : {}"
        >
          <span
            class="font-cinzel font-bold text-sm"
            :style="{ color: priorityOwner === 'player1' ? PLAYER_COLORS.player1 : '#64748b' }"
          >
            {{ PLAYER_NAMES.player1 }}
          </span>
        </div>
        <div
          class="px-3 py-1 rounded-md border transition-all duration-300"
          :class="[
            priorityOwner === 'player2'
              ? 'border-fencing-gold bg-fencing-gold/10 animate-priority-pulse'
              : 'border-slate-700',
          ]"
          :style="priorityOwner === 'player2' ? { color: PLAYER_COLORS.player2 } : {}"
        >
          <span
            class="font-cinzel font-bold text-sm"
            :style="{ color: priorityOwner === 'player2' ? PLAYER_COLORS.player2 : '#64748b' }"
          >
            {{ PLAYER_NAMES.player2 }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
