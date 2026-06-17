<script setup lang="ts">
import { computed } from 'vue';
import type { FencerState } from '@/types/game';
import { FENCER, SWORD, WEAPONS } from '@/utils/constants';
import type { WeaponType } from '@/types/game';

const props = defineProps<{
  fencer: FencerState;
  weapon: WeaponType;
}>();

const style = computed(() => ({
  left: `${props.fencer.x}%`,
  top: `${props.fencer.y}%`,
  width: `${FENCER.WIDTH}%`,
  height: `${FENCER.HEIGHT}%`,
  transform: `translate(-50%, -50%) scaleX(${props.fencer.facing === 'left' ? -1 : 1})`,
  transition: 'left 0.05s linear, top 0.05s linear',
}));

const color = computed(() => props.fencer.color);

const swordLength = computed(() => WEAPONS[props.weapon]?.swordLength || SWORD.LENGTH);

const swordStyle = computed(() => {
  const attackExtend = props.fencer.isAttacking
    ? Math.sin(props.fencer.attackProgress * Math.PI) * swordLength.value * 2
    : 0;

  const parryOffset = props.fencer.isParrying
    ? Math.sin(props.fencer.parryProgress * Math.PI) * 15
    : 0;

  return {
    width: `${swordLength.value + attackExtend / 3}%`,
    transform: `translateX(${attackExtend * 0.5}%) rotate(${parryOffset * 0.5}deg)`,
    transition: props.fencer.isAttacking || props.fencer.isParrying ? 'none' : 'width 0.1s ease-out',
  };
});

const parryGlowStyle = computed(() => {
  if (!props.fencer.isParrying) return {};
  const intensity = Math.sin(props.fencer.parryProgress * Math.PI);
  return {
    boxShadow: `0 0 ${10 + intensity * 20}px ${color.value}, 0 0 ${20 + intensity * 30}px ${color.value}50`,
  };
});

const riposteIndicatorStyle = computed(() => {
  if (!props.fencer.canRiposte) return {};
  return {
    animation: 'riposte-pulse 0.5s ease-in-out infinite',
  };
});

const footworkOffset = computed(() => {
  if (props.fencer.footwork === 'idle') return { x: 0, y: 0, scale: 1 };
  const progress = props.fencer.footworkProgress;
  if (props.fencer.footwork === 'lunge') {
    const stretch = 1 + Math.sin(progress * Math.PI) * 0.1;
    return { x: 0, y: 0, scale: stretch };
  }
  if (props.fencer.footwork === 'flick') {
    const jump = Math.sin(progress * Math.PI) * 2;
    return { x: 0, y: -jump, scale: 1 };
  }
  if (props.fencer.footwork === 'cross') {
    const lean = Math.sin(progress * Math.PI) * 3;
    return { x: lean, y: 0, scale: 1 };
  }
  return { x: 0, y: 0, scale: 1 };
});

const bodyStyle = computed(() => ({
  transform: `translateY(${footworkOffset.value.y}px) scale(${footworkOffset.value.scale})`,
}));

const weaponSvg = computed(() => {
  const w = WEAPONS[props.weapon];
  if (w.type === 'epee') {
    return 'M0,0 C2,1 4,1 6,0 L5,-1 L7,0 L5,1 Z';
  } else if (w.type === 'sabre') {
    return 'M0,0 C2,-1 4,-1 6,0 L6,0.5 C3,0 1,0.5 0,0.5 Z';
  }
  return 'M0,0 L5,-0.5 L7,0 L5,0.5 Z';
});
</script>

<template>
  <div
    class="absolute z-10"
    :class="{ 'hit-flash': fencer.isHit }"
    :style="style"
  >
    <div
      v-if="fencer.hasPriority"
      class="absolute -top-3 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full animate-priority-pulse z-20"
      :style="{ backgroundColor: color, color: color }"
    />

    <div
      v-if="fencer.canRiposte"
      class="absolute -top-5 left-1/2 -translate-x-1/2 z-20 px-2 py-0.5 text-[10px] font-bold rounded-full bg-yellow-500 text-black"
      :style="riposteIndicatorStyle"
    >
      还击
    </div>

    <div
      v-if="fencer.isParrying"
      class="absolute inset-0 rounded-lg pointer-events-none z-5"
      :style="parryGlowStyle"
    />

    <svg viewBox="0 0 100 200" class="w-full h-full overflow-visible" :style="bodyStyle">
      <defs>
        <linearGradient :id="`bodyGrad-${fencer.id}`" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" :stop-color="color" stop-opacity="1" />
          <stop offset="100%" :stop-color="color" stop-opacity="0.7" />
        </linearGradient>
        <filter :id="`glow-${fencer.id}`">
          <feGaussianBlur stdDeviation="1" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter :id="`parryGlow-${fencer.id}`">
          <feGaussianBlur stdDeviation="2" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g class="head-mask-group">
        <ellipse cx="50" cy="22" rx="14" ry="16" fill="#1a1a2e" stroke="#4a4a5a" stroke-width="2" />
        <ellipse cx="50" cy="22" rx="10" ry="12" fill="none" stroke="#5a5a6a" stroke-width="1" />
        <line x1="40" y1="15" x2="60" y2="15" stroke="#6a6a7a" stroke-width="0.5" opacity="0.6" />
        <line x1="40" y1="22" x2="60" y2="22" stroke="#6a6a7a" stroke-width="0.5" opacity="0.6" />
        <line x1="40" y1="29" x2="60" y2="29" stroke="#6a6a7a" stroke-width="0.5" opacity="0.6" />
      </g>

      <g class="body-group">
        <path
          d="M30,45 L25,50 L22,90 L30,120 L70,120 L78,90 L75,50 L70,45 Q50,38 30,45"
          :fill="`url(#bodyGrad-${fencer.id})`"
          stroke="rgba(255,255,255,0.3)"
          stroke-width="1"
        />
        <path
          d="M35,55 Q50,50 65,55 L63,80 Q50,75 37,80 Z"
          fill="rgba(255,255,255,0.15)"
        />
        <line x1="50" y1="50" x2="50" y2="110" stroke="rgba(255,255,255,0.1)" stroke-width="1" />
      </g>

      <g class="sword-arm-group" :style="swordStyle">
        <path
          d="M70,60 L80,55 L90,58 L88,62 L78,63 Z"
          fill="rgba(255,255,255,0.8)"
          stroke="rgba(200,200,200,0.5)"
          :filter="fencer.isParrying ? `url(#parryGlow-${fencer.id})` : ''"
        />
        <path
          d="M88,60 L96,59 L94,56 L100,57 L100,63 L94,64 L96,61 L88,62 Z"
          fill="#888"
          stroke="#666"
          stroke-width="0.5"
        />
        <rect
          :x="99"
          y="58.5"
          :width="swordLength * 3"
          height="3"
          rx="1"
          fill="#c0c0c0"
          stroke="#909090"
          stroke-width="0.5"
          :filter="fencer.isParrying ? `url(#parryGlow-${fencer.id})` : `url(#glow-${fencer.id})`"
        />
        <circle :cx="99 + swordLength * 3" cy="60" r="1.5" :fill="color" opacity="0.8" />
        <path :d="`M${99 + swordLength * 3},60 ${weaponSvg}`" fill="#d0d0d0" opacity="0.6" />
      </g>

      <g class="rear-arm-group">
        <path
          d="M30,60 L20,58 L12,62 L14,66 L24,68 Z"
          fill="rgba(255,255,255,0.7)"
          stroke="rgba(200,200,200,0.4)"
          opacity="0.8"
        />
      </g>

      <g class="legs-group">
        <path
          d="M38,120 L36,145 L32,195 L42,195 L46,150 L48,120"
          fill="#1a1a2e"
          stroke="rgba(255,255,255,0.2)"
          stroke-width="0.5"
        />
        <path
          d="M52,120 L54,150 L58,195 L68,195 L64,145 L62,120"
          fill="#1a1a2e"
          stroke="rgba(255,255,255,0.2)"
          stroke-width="0.5"
        />
        <ellipse cx="37" cy="196" rx="8" ry="3" fill="#2a2a3e" />
        <ellipse cx="63" cy="196" rx="8" ry="3" fill="#2a2a3e" />
      </g>

      <g v-if="fencer.isAttacking" class="attack-effect">
        <line
          :x1="100 + (fencer.attackProgress * 20)"
          y1="60"
          :x2="130 + (fencer.attackProgress * 30)"
          y2="60"
          :stroke="color"
          stroke-width="2"
          :opacity="1 - fencer.attackProgress"
        />
        <circle
          :cx="130 + (fencer.attackProgress * 30)"
          cy="60"
          r="4"
          fill="none"
          :stroke="color"
          stroke-width="2"
          :opacity="0.8 - fencer.attackProgress * 0.8"
        />
      </g>

      <g v-if="fencer.isParrying" class="parry-effect">
        <circle
          cx="110"
          cy="60"
          :r="10 + Math.sin(fencer.parryProgress * Math.PI) * 15"
          fill="none"
          :stroke="color"
          stroke-width="2"
          :opacity="0.6 - fencer.parryProgress * 0.4"
        />
        <circle
          cx="110"
          cy="60"
          :r="5 + Math.sin(fencer.parryProgress * Math.PI) * 8"
          fill="none"
          :stroke="'#ffffff'"
          stroke-width="1"
          :opacity="0.8 - fencer.parryProgress * 0.6"
        />
      </g>
    </svg>

    <div
      v-if="fencer.footwork !== 'idle'"
      class="absolute bottom-0 left-1/2 -translate-x-1/2 text-[9px] font-bold text-white/70 whitespace-nowrap"
    >
      {{ fencer.footwork === 'lunge' ? '弓步' : fencer.footwork === 'flick' ? '弹跳' : '交叉' }}
    </div>
  </div>
</template>

<style scoped>
@keyframes riposte-pulse {
  0%, 100% { transform: translateX(-50%) scale(1); opacity: 1; }
  50% { transform: translateX(-50%) scale(1.2); opacity: 0.7; }
}
</style>
