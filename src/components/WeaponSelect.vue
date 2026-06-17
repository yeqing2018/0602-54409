<script setup lang="ts">
import { computed, ref } from 'vue';
import type { WeaponType, AIStyle, TrainingDrillType } from '@/types/game';
import { WEAPONS } from '@/utils/constants';

const props = defineProps<{
  selectedWeapon: WeaponType;
}>();

const emit = defineEmits<{
  select: [weapon: WeaponType];
  start: [mode: 'versus' | 'ai' | 'training', drillType?: TrainingDrillType];
}>();

type GameMode = 'versus' | 'ai' | 'training';

const selectedMode = ref<GameMode>('versus');
const selectedAIStyle = ref<AIStyle>('balanced');
const selectedDrill = ref<TrainingDrillType>('lunge');

const weaponList = computed(() => Object.values(WEAPONS));

const bodyPartLabels: Record<string, string> = {
  head: '头部',
  mask: '面罩',
  torso: '躯干',
  arms: '手臂',
  legs: '腿部',
};

const aiStyleLabels: Record<AIStyle, { name: string; description: string; icon: string }> = {
  aggressive: { name: '进攻型', description: '主动出击，节奏快，擅长连续进攻', icon: '⚔️' },
  defensive: { name: '防守反击型', description: '稳守反击，抓对手破绽，精准致命', icon: '🛡️' },
  balanced: { name: '均衡型', description: '攻守兼备，随机应变，战术灵活', icon: '⚖️' },
};

const drillLabels: Record<TrainingDrillType, { name: string; description: string; icon: string }> = {
  lunge: { name: '弓步训练', description: '练习标准弓步，提升距离控制能力', icon: '🏃' },
  flick: { name: '弹跳步训练', description: '练习弹跳步，提高脚下灵活性', icon: '🦘' },
  cross: { name: '交叉步训练', description: '练习交叉步，增强横向移动', icon: '↔️' },
  combo: { name: '综合训练', description: '混合多种步法，模拟实战场景', icon: '🎯' },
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

const handleStart = () => {
  if (selectedMode.value === 'training') {
    emit('start', 'training', selectedDrill.value);
  } else {
    emit('start', selectedMode.value);
  }
};

const getModeButtonClass = (mode: GameMode) => {
  return selectedMode.value === mode
    ? 'bg-fencing-gold text-fencing-dark border-fencing-gold shadow-lg shadow-fencing-gold/30'
    : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:border-slate-600 hover:text-slate-300';
};
</script>

<template>
  <div class="min-h-screen w-full flex flex-col items-center justify-center px-6 py-12 bg-gradient-to-br from-fencing-dark via-slate-900 to-fencing-dark">
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-20 left-10 w-64 h-64 bg-fencing-gold/5 rounded-full blur-3xl" />
      <div class="absolute bottom-20 right-10 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-red-500/5 rounded-full blur-3xl" />
    </div>

    <div class="relative z-10 text-center mb-10">
      <h1
        class="font-cinzel text-6xl font-black mb-3 text-gold-gradient animate-title-glow tracking-wider"
      >
        击剑对决
      </h1>
      <p class="text-xl text-slate-400 font-cinzel tracking-widest mb-2">FENCING DUEL</p>
      <div class="w-40 h-1 mx-auto bg-gradient-to-r from-transparent via-fencing-gold to-transparent mb-3" />
      <p class="text-slate-500">
        选择你的武器和模式，开始对决
      </p>
    </div>

    <div class="relative z-10 flex items-center gap-3 mb-8">
      <button
        class="px-6 py-3 rounded-xl font-cinzel font-bold text-sm tracking-wider border-2 transition-all duration-300"
        :class="getModeButtonClass('versus')"
        @click="selectedMode = 'versus'"
      >
        👥 双人对战
      </button>
      <button
        class="px-6 py-3 rounded-xl font-cinzel font-bold text-sm tracking-wider border-2 transition-all duration-300"
        :class="getModeButtonClass('ai')"
        @click="selectedMode = 'ai'"
      >
        🤖 AI 对战
      </button>
      <button
        class="px-6 py-3 rounded-xl font-cinzel font-bold text-sm tracking-wider border-2 transition-all duration-300"
        :class="getModeButtonClass('training')"
        @click="selectedMode = 'training'"
      >
        🎓 步法训练
      </button>
    </div>

    <div v-if="selectedMode === 'ai'" class="relative z-10 flex gap-4 mb-8">
      <div
        v-for="(style, key in aiStyleLabels"
        :key="key"
        class="px-5 py-3 rounded-xl border-2 cursor-pointer transition-all duration-300"
        :class="selectedAIStyle === key
          ? 'border-fencing-gold bg-fencing-gold/10'
          : 'border-slate-700 bg-slate-900/50 hover:border-slate-600'"
        @click="selectedAIStyle = key as AIStyle"
      >
        <div class="text-2xl mb-1">{{ style.icon }}</div>
        <div class="font-bold text-white text-sm mb-1">{{ style.name }}</div>
        <div class="text-xs text-slate-400" style="max-width: 100px">{{ style.description }}</div>
      </div>
    </div>

    <div v-if="selectedMode === 'training'" class="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-3 mb-8 max-w-2xl w-full">
      <div
        v-for="(drill, key in drillLabels"
        :key="key"
        class="p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 text-center"
        :class="selectedDrill === key
          ? 'border-fencing-gold bg-fencing-gold/10'
          : 'border-slate-700 bg-slate-900/50 hover:border-slate-600'"
        @click="selectedDrill = key as TrainingDrillType"
      >
        <div class="text-3xl mb-2">{{ drill.icon }}</div>
        <div class="font-bold text-white text-sm mb-1">{{ drill.name }}</div>
        <div class="text-xs text-slate-400">{{ drill.description }}</div>
      </div>
    </div>

    <div class="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full mb-8">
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
          <div class="w-28 h-14 mb-4 flex items-center justify-center" v-html="renderSwordSVG(weapon.type)" />

          <div class="text-center mb-3">
            <h3 class="font-cinzel text-2xl font-bold text-white mb-1">
              {{ weapon.name }}
            </h3>
            <p class="text-xs text-slate-400 font-cinzel tracking-widest">
              {{ weapon.nameEn.toUpperCase() }}
            </p>
          </div>

          <p class="text-xs text-slate-300 text-center mb-4 leading-relaxed">
            {{ weapon.description }}
          </p>

          <div class="w-full space-y-2">
            <div>
              <p class="text-[10px] text-slate-500 mb-1 uppercase tracking-wider">有效部位</p>
              <div class="flex flex-wrap gap-1">
                <span
                  v-for="part in weapon.targetAreas"
                  :key="part"
                  class="px-1.5 py-0.5 text-[10px] rounded-full border"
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

            <div class="grid grid-cols-2 gap-2 pt-2 border-t border-slate-700/50">
              <div class="flex items-center gap-1.5">
                <div
                  class="w-2 h-2 rounded-full"
                  :class="weapon.hasPriorityRule ? 'bg-yellow-400' : 'bg-slate-600'"
                />
                <span
                  class="text-[10px]"
                  :class="weapon.hasPriorityRule ? 'text-yellow-400' : 'text-slate-500'"
                >
                  优先权
                </span>
              </div>
              <div class="flex items-center gap-1.5">
                <div
                  class="w-2 h-2 rounded-full"
                  :class="weapon.simultaneousScoring ? 'bg-green-400' : 'bg-slate-600'"
                />
                <span
                  class="text-[10px]"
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

    <div v-if="selectedMode === 'versus'" class="relative z-10 text-center mb-8">
      <div class="inline-flex items-center gap-6 px-6 py-3 bg-slate-900/80 backdrop-blur-sm rounded-xl border border-slate-700/50">
        <div class="flex items-center gap-3">
          <div
            class="w-8 h-8 rounded-full flex items-center justify-center border-2"
            style="border-color: #dc2626; color: #dc2626"
          >
            <span class="font-cinzel font-bold text-xs">P1</span>
          </div>
          <div class="text-left">
            <p class="text-[10px] text-slate-500 uppercase tracking-wider mb-0.5">红方 控制</p>
            <p class="font-mono text-xs text-slate-300">
              <kbd class="px-1 py-0.5 bg-slate-800 rounded text-[10px] border border-slate-700">WASD</kbd>
              移动
              <span class="mx-0.5 text-slate-600">·</span>
              <kbd class="px-1.5 py-0.5 bg-slate-800 rounded text-[10px] border border-slate-700">SPACE</kbd>
              出剑
              <span class="mx-0.5 text-slate-600">·</span>
              <kbd class="px-1 py-0.5 bg-slate-800 rounded text-[10px] border border-slate-700">Q</kbd>
              格挡
              <span class="mx-0.5 text-slate-600">·</span>
              <kbd class="px-1 py-0.5 bg-slate-800 rounded text-[10px] border border-slate-700">E</kbd>
              弓步
            </p>
          </div>
        </div>

        <div class="h-10 w-px bg-slate-700" />

        <div class="flex items-center gap-3">
          <div
            class="w-8 h-8 rounded-full flex items-center justify-center border-2"
            style="border-color: #2563eb; color: #2563eb"
          >
            <span class="font-cinzel font-bold text-xs">P2</span>
          </div>
          <div class="text-left">
            <p class="text-[10px] text-slate-500 uppercase tracking-wider mb-0.5">蓝方 控制</p>
            <p class="font-mono text-xs text-slate-300">
              <kbd class="px-1 py-0.5 bg-slate-800 rounded text-[10px] border border-slate-700">↑↓←→</kbd>
              移动
              <span class="mx-0.5 text-slate-600">·</span>
              <kbd class="px-1.5 py-0.5 bg-slate-800 rounded text-[10px] border border-slate-700">ENTER</kbd>
              出剑
              <span class="mx-0.5 text-slate-600">·</span>
              <kbd class="px-1 py-0.5 bg-slate-800 rounded text-[10px] border border-slate-700">SHIFT</kbd>
              格挡
              <span class="mx-0.5 text-slate-600">·</span>
              <kbd class="px-1 py-0.5 bg-slate-800 rounded text-[10px] border border-slate-700">P</kbd>
              弓步
            </p>
          </div>
        </div>
      </div>
    </div>

    <div v-if="selectedMode === 'ai'" class="relative z-10 text-center mb-8">
      <div class="inline-flex items-center gap-6 px-6 py-3 bg-slate-900/80 backdrop-blur-sm rounded-xl border border-slate-700/50">
        <div class="flex items-center gap-3">
          <div
            class="w-8 h-8 rounded-full flex items-center justify-center border-2"
            style="border-color: #dc2626; color: #dc2626"
          >
            <span class="font-cinzel font-bold text-xs">你</span>
          </div>
          <div class="text-left">
            <p class="text-[10px] text-slate-500 uppercase tracking-wider mb-0.5">玩家 控制</p>
            <p class="font-mono text-xs text-slate-300">
              <kbd class="px-1 py-0.5 bg-slate-800 rounded text-[10px] border border-slate-700">WASD</kbd>
              移动 · 
              <kbd class="px-1.5 py-0.5 bg-slate-800 rounded text-[10px] border border-slate-700">SPACE</kbd>
              出剑 · 
              <kbd class="px-1 py-0.5 bg-slate-800 rounded text-[10px] border border-slate-700">Q</kbd>
              格挡 · 
              <kbd class="px-1 py-0.5 bg-slate-800 rounded text-[10px] border border-slate-700">E</kbd>
              弓步
            </p>
          </div>
        </div>
        <div class="text-fencing-gold font-bold">VS</div>
        <div class="flex items-center gap-3">
          <div
            class="w-8 h-8 rounded-full flex items-center justify-center border-2"
            style="border-color: #2563eb; color: #2563eb"
          >
            <span class="font-cinzel font-bold text-xs">AI</span>
          </div>
          <div class="text-left">
            <p class="text-[10px] text-slate-500 uppercase tracking-wider mb-0.5">电脑对手</p>
            <p class="font-mono text-xs text-slate-300">{{ aiStyleLabels[selectedAIStyle].name }}</p>
          </div>
        </div>
      </div>
    </div>

    <button
      class="relative z-10 btn-gold text-lg font-cinzel tracking-widest px-14 py-3.5"
      @click="handleStart"
    >
      {{ selectedMode === 'training' ? '开始训练' : '开始对决' }}
      <span class="ml-3 text-sm opacity-80">⚔ START</span>
    </button>
  </div>
</template>
