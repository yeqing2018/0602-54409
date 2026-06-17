import { reactive } from 'vue';
import type { PlayerId, FencerState, FootworkType } from '@/types/game';
import { KEY_MAPPING, PISTE, FENCER, SWORD, FOOTWORK, WEAPONS } from '@/utils/constants';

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
    isParrying: false,
    parryProgress: 0,
    parryStartTime: 0,
    parryCooldownEnd: 0,
    canRiposte: false,
    riposteWindowEnd: 0,
    footwork: 'idle',
    footworkProgress: 0,
    footworkStartTime: 0,
    footworkVelocityX: 0,
    footworkVelocityY: 0,
    isAI: false,
    comboCount: 0,
    perfectParryCount: 0,
    attackCount: 0,
    hitCount: 0,
  });

  const handleKeyDown = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    keysPressed.add(key);
    if (key === ' ' || key === 'enter' || key.startsWith('arrow') || key === 'shift') {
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

  const startFootwork = (
    fencer: FencerState,
    type: FootworkType,
    currentTime: number,
    direction: number
  ) => {
    if (fencer.footwork !== 'idle') return false;

    fencer.footwork = type;
    fencer.footworkStartTime = currentTime;
    fencer.footworkProgress = 0;

    switch (type) {
      case 'lunge':
        fencer.footworkVelocityX = direction * FOOTWORK.LUNGE_DISTANCE;
        fencer.footworkVelocityY = 0;
        break;
      case 'flick':
        fencer.footworkVelocityX = direction * FOOTWORK.FLICK_DISTANCE;
        fencer.footworkVelocityY = -3;
        break;
      case 'cross':
        fencer.footworkVelocityX = direction * FOOTWORK.CROSS_DISTANCE;
        fencer.footworkVelocityY = 0;
        break;
      default:
        fencer.footworkVelocityX = 0;
        fencer.footworkVelocityY = 0;
    }
    return true;
  };

  const getFootworkDuration = (type: FootworkType): number => {
    switch (type) {
      case 'lunge': return FOOTWORK.LUNGE_DURATION;
      case 'flick': return FOOTWORK.FLICK_DURATION;
      case 'cross': return FOOTWORK.CROSS_DURATION;
      default: return 0;
    }
  };

  const getFootworkCooldown = (type: FootworkType): number => {
    switch (type) {
      case 'lunge': return FOOTWORK.LUNGE_COOLDOWN;
      case 'flick': return FOOTWORK.FLICK_COOLDOWN;
      case 'cross': return FOOTWORK.CROSS_COOLDOWN;
      default: return 0;
    }
  };

  const updateFootwork = (fencer: FencerState, currentTime: number) => {
    if (fencer.footwork === 'idle') return;

    const duration = getFootworkDuration(fencer.footwork);
    const elapsed = currentTime - fencer.footworkStartTime;

    if (elapsed >= duration) {
      fencer.footwork = 'idle';
      fencer.footworkProgress = 0;
      fencer.footworkVelocityX = 0;
      fencer.footworkVelocityY = 0;
      return;
    }

    fencer.footworkProgress = elapsed / duration;

    const progress = fencer.footworkProgress;
    let velocityFactor: number;

    if (fencer.footwork === 'lunge') {
      velocityFactor = Math.sin(progress * Math.PI) * 2;
    } else if (fencer.footwork === 'flick') {
      velocityFactor = Math.sin(progress * Math.PI) * 1.5;
    } else {
      velocityFactor = 1 - Math.abs(progress - 0.5) * 2;
    }

    const dir = fencer.facing === 'right' ? 1 : -1;
    fencer.x += dir * fencer.footworkVelocityX * velocityFactor * 0.05;

    if (fencer.footwork === 'flick') {
      const jumpFactor = Math.sin(progress * Math.PI) * 3;
      fencer.y -= jumpFactor * 0.1;
    }
  };

  const updateParry = (fencer: FencerState, currentTime: number, weaponType: string) => {
    const weapon = WEAPONS[weaponType] || WEAPONS.foil;
    const parryDuration = weapon.parryDuration || SWORD.PARRY_DURATION;

    if (!fencer.isParrying) return;

    const elapsed = currentTime - fencer.parryStartTime;
    if (elapsed >= parryDuration) {
      fencer.isParrying = false;
      fencer.parryProgress = 0;
    } else {
      fencer.parryProgress = elapsed / parryDuration;
    }
  };

  const updateRiposteWindow = (fencer: FencerState, currentTime: number) => {
    if (fencer.canRiposte && currentTime > fencer.riposteWindowEnd) {
      fencer.canRiposte = false;
    }
  };

  const triggerParry = (fencer: FencerState, currentTime: number, weaponType: string) => {
    const weapon = WEAPONS[weaponType] || WEAPONS.foil;
    const parryDuration = weapon.parryDuration || SWORD.PARRY_DURATION;
    const parryCooldown = weapon.parryCooldown || SWORD.PARRY_COOLDOWN;

    if (fencer.isParrying) return false;
    if (fencer.isAttacking) return false;
    if (currentTime < fencer.parryCooldownEnd) return false;

    fencer.isParrying = true;
    fencer.parryStartTime = currentTime;
    fencer.parryProgress = 0;
    fencer.parryCooldownEnd = currentTime + parryDuration + parryCooldown;
    return true;
  };

  const triggerHitFlash = (fencer: FencerState, currentTime: number) => {
    fencer.isHit = true;
    fencer.hitFlashTime = currentTime;
  };

  const triggerRiposteWindow = (fencer: FencerState, currentTime: number, weaponType: string) => {
    const weapon = WEAPONS[weaponType] || WEAPONS.foil;
    const riposteWindow = weapon.riposteWindow || SWORD.RIPOSTE_WINDOW;
    fencer.canRiposte = true;
    fencer.riposteWindowEnd = currentTime + riposteWindow;
  };

  const updateFencerMovement = (
    fencer: FencerState,
    playerId: PlayerId,
    deltaTime: number,
    currentTime: number,
    weaponType: string = 'foil'
  ) => {
    const mapping = KEY_MAPPING[playerId];
    const speedFactor = deltaTime / 16.67;
    const speed = FENCER.MOVE_SPEED * speedFactor;
    const weapon = WEAPONS[weaponType] || WEAPONS.foil;
    const attackDuration = weapon.attackDuration || SWORD.ATTACK_DURATION;
    const attackCooldown = weapon.attackCooldown || SWORD.ATTACK_COOLDOWN;

    updateParry(fencer, currentTime, weaponType);
    updateRiposteWindow(fencer, currentTime);
    updateFootwork(fencer, currentTime);

    let dx = 0;
    let dy = 0;

    if (fencer.footwork === 'idle') {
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
    }

    fencer.x = Math.max(PISTE.MIN_X, Math.min(PISTE.MAX_X, fencer.x));
    fencer.y = Math.max(PISTE.MIN_Y, Math.min(PISTE.MAX_Y, fencer.y));

    if (fencer.isAttacking) {
      const elapsed = currentTime - fencer.attackStartTime;
      if (elapsed >= attackDuration) {
        fencer.isAttacking = false;
        fencer.attackProgress = 0;
      } else {
        fencer.attackProgress = elapsed / attackDuration;
      }
    }

    if (
      !fencer.isAttacking &&
      !fencer.isParrying &&
      isKeyPressed(mapping.attack) &&
      currentTime >= fencer.attackCooldownEnd
    ) {
      fencer.isAttacking = true;
      fencer.attackStartTime = currentTime;
      fencer.attackProgress = 0;
      fencer.attackCooldownEnd = currentTime + attackDuration + attackCooldown;
      fencer.attackCount++;
    }

    if (
      !fencer.isAI &&
      mapping.parry &&
      isKeyPressed(mapping.parry) &&
      !fencer.isAttacking &&
      !fencer.isParrying &&
      currentTime >= fencer.parryCooldownEnd
    ) {
      triggerParry(fencer, currentTime, weaponType);
    }

    if (
      !fencer.isAI &&
      mapping.lunge &&
      isKeyPressed(mapping.lunge) &&
      fencer.footwork === 'idle'
    ) {
      const dir = fencer.facing === 'right' ? 1 : -1;
      startFootwork(fencer, 'lunge', currentTime, dir);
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

  return {
    keysPressed,
    initFencer,
    setupKeyboardListeners,
    removeKeyboardListeners,
    isKeyPressed,
    updateFencerMovement,
    updateFacing,
    triggerHitFlash,
    triggerParry,
    triggerRiposteWindow,
    startFootwork,
    updateFootwork,
    updateParry,
    updateRiposteWindow,
  };
}
