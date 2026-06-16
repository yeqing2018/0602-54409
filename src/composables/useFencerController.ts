import { reactive } from 'vue';
import type { PlayerId, FencerState } from '@/types/game';
import { KEY_MAPPING, PISTE, FENCER, SWORD } from '@/utils/constants';

export function useFencerController() {
  const keysPressed = reactive<Set<string>>(new Set());

  const initFencer = (
    id: PlayerId,
    x: number,
    y: number,
    facing: 'left' | 'right',
    color: string
  ): FencerState => ({
    id,
    x,
    y,
    facing,
    isAttacking: false,
    attackProgress: 0,
    attackStartTime: 0,
    attackCooldownEnd: 0,
    hasPriority: false,
    score: 0,
    color,
    isHit: false,
    hitFlashTime: 0,
  });

  const handleKeyDown = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    keysPressed.add(key);
    if (key === ' ' || key === 'enter' || key.startsWith('arrow')) {
      e.preventDefault();
    }
  };

  const handleKeyUp = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    keysPressed.delete(key);
  };

  const setupKeyboardListeners = () => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
  };

  const removeKeyboardListeners = () => {
    window.removeEventListener('keydown', handleKeyDown);
    window.removeEventListener('keyup', handleKeyUp);
  };

  const isKeyPressed = (key: string) => keysPressed.has(key.toLowerCase());

  const updateFencerMovement = (
    fencer: FencerState,
    playerId: PlayerId,
    deltaTime: number,
    currentTime: number
  ) => {
    const mapping = KEY_MAPPING[playerId];
    const speedFactor = deltaTime / 16.67;
    const speed = FENCER.MOVE_SPEED * speedFactor;

    let dx = 0;
    let dy = 0;

    if (fencer.facing === 'right') {
      if (isKeyPressed(mapping.forward)) dx += speed;
      if (isKeyPressed(mapping.backward)) dx -= speed;
    } else {
      if (isKeyPressed(mapping.forward)) dx -= speed;
      if (isKeyPressed(mapping.backward)) dx += speed;
    }

    if (isKeyPressed(mapping.up)) dy -= speed * FENCER.JUMP_HEIGHT;
    if (isKeyPressed(mapping.down)) dy += speed * FENCER.JUMP_HEIGHT;

    fencer.x += dx;
    fencer.y += dy;

    fencer.x = Math.max(PISTE.MIN_X, Math.min(PISTE.MAX_X, fencer.x));
    fencer.y = Math.max(PISTE.MIN_Y, Math.min(PISTE.MAX_Y, fencer.y));

    if (fencer.isAttacking) {
      const elapsed = currentTime - fencer.attackStartTime;
      if (elapsed >= SWORD.ATTACK_DURATION) {
        fencer.isAttacking = false;
        fencer.attackProgress = 0;
      } else {
        fencer.attackProgress = elapsed / SWORD.ATTACK_DURATION;
      }
    }

    if (
      !fencer.isAttacking &&
      isKeyPressed(mapping.attack) &&
      currentTime >= fencer.attackCooldownEnd
    ) {
      fencer.isAttacking = true;
      fencer.attackStartTime = currentTime;
      fencer.attackProgress = 0;
      fencer.attackCooldownEnd = currentTime + SWORD.ATTACK_COOLDOWN;
    }

    if (fencer.isHit) {
      if (currentTime - fencer.hitFlashTime > 300) {
        fencer.isHit = false;
      }
    }
  };

  const updateFacing = (
    fencer1: FencerState,
    fencer2: FencerState
  ) => {
    fencer1.facing = fencer1.x < fencer2.x ? 'right' : 'left';
    fencer2.facing = fencer2.x < fencer1.x ? 'right' : 'left';
  };

  const triggerHitFlash = (fencer: FencerState, currentTime: number) => {
    fencer.isHit = true;
    fencer.hitFlashTime = currentTime;
  };

  return {
    keysPressed,
    initFencer,
    setupKeyboardListeners,
    removeKeyboardListeners,
    isKeyPressed,
    updateFencerMovement,
    updateFacing,
    triggerHitFlash,
  };
}
