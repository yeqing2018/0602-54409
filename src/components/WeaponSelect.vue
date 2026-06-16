<script setup lang="ts">
import { computed } from 'vue';
import type { WeaponType } from '@/types/game';
import { WEAPONS } from '@/utils/constants';

const props = defineProps<{
  selectedWeapon: WeaponType;
}>();

const emit = defineEmits<{
  select: [weapon: WeaponType];
  start: [];
}>();

const weaponList = computed(() => Object.values(WEAPONS));

const bodyPartLabels: Record<string, string> = {
  head: '头部',
  mask: '面罩',
  torso: '躯干',
  arms: '手臂',
  legs: '腿部',
};

const renderSwordSVG = (type: WeaponType) => {
  if (type === 'foil') {
    return `<svg viewBox="0 0 120 40" class="w-full h-full">
      <defs>
        <linearGradient id="foilGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#888" />
          <stop offset="50%" stop-color="#ddd" />
          <stop offset="100%" stop-color="#888" />
        </linearGradient>
      </defs>
      <ellipse cx="10" cy="20" rx="8" ry="10" fill="#333" stroke="#555" stroke-width="1"/>
      <circle cx="10" cy="20" r="5" fill="#222" />
      <rect x="15" y="18" width="90" height="4" fill="url(#foilGrad)" />
      <circle cx="108" cy="20" r="2" fill="#c0c0c0" />
    </svg>`;
  }
  if (type === 'epee') {
    return `<svg viewBox="0 0 120 40" class="w-full h-full">
      <defs>
        <linearGradient id="epeeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#666" />
          <stop offset="50%" stop-color="#bbb" />
          <stop offset="100%" stop-color="#666" />
        </linearGradient>
      </defs>
      <path d="M0,20 L6,10 L14,10 L16,20 L14,30 L6,30 Z" fill="#333" stroke="#555" stroke-width="1"/>
      <rect x="14" y="17" width="92" height="6" fill="url(#epeeGrad)" />
      <path d="M106,20 L118,18 L118,22 Z" fill="#d4af37" />
    </svg>`;
  }
  return `<svg viewBox="0 0 120 40" class="w-full h-full">
    <defs>
      <linearGradient id="sabreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#555" />
        <stop offset="50%" stop-color="#aaa" />
        <stop offset="100%" stop-color="#555" />
      </linearGradient>
    </defs>
    <path d="M2,12 Q12,8 18,20 Q12,32 2,28 Z" fill="#8B0000" stroke="#660000" stroke-width="1"/>
    <path d="M5,15 Q12,12 15,20 Q12,28 5,25 Z" fill="#660000" />
    <path d="M15,20 Q40,8 100,18 Q105,20 100,22 Q40,32 15,20 Z" fill="url(#sabreGrad)" />
    <path d="M95,18 Q105,15 115,18" fill="none" stroke="#c0c0c0" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
};
</script>

<template>
  <div class="min-h-screen w-full flex flex-col items-center justify-center px-6 py-12 bg-gradient-to-br from-fencing-dark via-slate-900 to-fencing-dark">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-20 left-10 w-64 h-64 bg-fencing-gold/5 rounded-full blur-3xl" />
      <div class="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-red-500/5 rounded-full blur-3xl" />
    </div>

    <div class="relative z-10 text-center mb-12">
      <h1
        class="font-cinzel text-7xl font-black mb-4 text-gold-gradient animate-title-glow tracking-wider"
      >
        击剑对决
      </h1>
      <p class="text-2xl text-slate-400 font-cinzel tracking-widest mb-2">FENCING DUEL</p>
      <div class="w-48 h-1 mx-auto bg-gradient-to-r from-transparent via-fencing-gold to-transparent mb-4" />
      <p class="text-slate-500 text-lg">
        选择你的武器，开始对决
      </p>
    </div>

    <div class="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl w-full mb-12">
      <div
        v-for="weapon in weaponList"
        :key="weapon.type"
        class="weapon-card"
        :class="{ selected: selectedWeapon === weapon.type }"
        @click="emit('select', weapon.type)"
      >
        <div
          v-if="selectedWeapon === weapon.type"
          class="absolute -top-2 -right-2 px-3 py-1 bg-fencing-gold text-fencing-dark text-xs font-bold rounded-full shadow-lg z-10"
        >
          已选择
        </div>

        <div class="flex flex-col items-center">
          <div class="w-32 h-16 mb-6 flex items-center justify-center" v-html="renderSwordSVG(weapon.type)" />

          <div class="text-center mb-4">
            <h3 class="font-cinzel text-3xl font-bold text-white mb-1">
              {{ weapon.name }}
            </h3>
            <p class="text-sm text-slate-400 font-cinzel tracking-widest">
              {{ weapon.nameEn.toUpperCase() }}
            </p>
          </div>

          <p class="text-sm text-slate-300 text-center mb-6 leading-relaxed">
            {{ weapon.description }}
          </p>

          <div class="w-full space-y-3">
            <div>
              <p class="text-xs text-slate-500 mb-2 uppercase tracking-wider">有效部位</p>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="part in weapon.targetAreas"
                  :key="part"
                  class="px-2 py-1 text-xs rounded-full border"
                  :class="
                    selectedWeapon === weapon.type
                      ? 'border-fencing-gold/50 text-fencing-gold bg-fencing-gold/10'
                      : 'border-slate-600 text-slate-400'
                  "
                >
                  {{ bodyPartLabels[part] }}
                </span>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-3 pt-3 border-t border-slate-700/50">
              <div class="flex items-center gap-2">
                <div
                  class="w-2 h-2 rounded-full"
                  :class="weapon.hasPriorityRule ? 'bg-yellow-400' : 'bg-slate-600'"
                />
                <span
                  class="text-xs"
                  :class="weapon.hasPriorityRule ? 'text-yellow-400' : 'text-slate-500'"
                >
                  优先权规则
                </span>
              </div>
              <div class="flex items-center gap-2">
                <div
                  class="w-2 h-2 rounded-full"
                  :class="weapon.simultaneousScoring ? 'bg-green-400' : 'bg-slate-600'"
                />
                <span
                  class="text-xs"
                  :class="weapon.simultaneousScoring ? 'text-green-400' : 'text-slate-500'"
                >
                  同时得分
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="relative z-10 text-center mb-10">
      <div class="inline-flex items-center gap-8 px-8 py-4 bg-slate-900/80 backdrop-blur-sm rounded-xl border border-slate-700/50">
        <div class="flex items-center gap-4">
          <div
            class="w-10 h-10 rounded-full flex items-center justify-center border-2"
            style="border-color: #dc2626; color: #dc2626"
          >
            <span class="font-cinzel font-bold text-sm">P1</span>
          </div>
          <div class="text-left">
            <p class="text-xs text-slate-500 uppercase tracking-wider mb-1">红方 控制</p>
            <p class="font-mono text-sm text-slate-300">
              <kbd class="px-1.5 py-0.5 bg-slate-800 rounded text-xs border border-slate-700">W</kbd>
              <kbd class="px-1.5 py-0.5 bg-slate-800 rounded text-xs border border-slate-700">A</kbd>
              <kbd class="px-1.5 py-0.5 bg-slate-800 rounded text-xs border border-slate-700">S</kbd>
              <kbd class="px-1.5 py-0.5 bg-slate-800 rounded text-xs border border-slate-700">D</kbd>
              移动
              <span class="mx-1 text-slate-600">·</span>
              <kbd class="px-2 py-0.5 bg-slate-800 rounded text-xs border border-slate-700">SPACE</kbd>
              出剑
            </p>
          </div>
        </div>

        <div class="h-12 w-px bg-slate-700" />

        <div class="flex items-center gap-4">
          <div
            class="w-10 h-10 rounded-full flex items-center justify-center border-2"
            style="border-color: #2563eb; color: #2563eb"
          >
            <span class="font-cinzel font-bold text-sm">P2</span>
          </div>
          <div class="text-left">
            <p class="text-xs text-slate-500 uppercase tracking-wider mb-1">蓝方 控制</p>
            <p class="font-mono text-sm text-slate-300">
              <kbd class="px-1.5 py-0.5 bg-slate-800 rounded text-xs border border-slate-700">↑</kbd>
              <kbd class="px-1.5 py-0.5 bg-slate-800 rounded text-xs border border-slate-700">←</kbd>
              <kbd class="px-1.5 py-0.5 bg-slate-800 rounded text-xs border border-slate-700">↓</kbd>
              <kbd class="px-1.5 py-0.5 bg-slate-800 rounded text-xs border border-slate-700">→</kbd>
              移动
              <span class="mx-1 text-slate-600">·</span>
              <kbd class="px-2 py-0.5 bg-slate-800 rounded text-xs border border-slate-700">ENTER</kbd>
              出剑
            </p>
          </div>
        </div>
      </div>
    </div>

    <button
      class="relative z-10 btn-gold text-xl font-cinzel tracking-widest px-16 py-4"
      @click="emit('start')"
    >
      开始对决
      <span class="ml-3 text-sm opacity-80">⚔ START</span>
    </button>
  </div>
</template>
