## 1. 架构设计

本项目为纯前端游戏项目，无需后端服务，所有逻辑在浏览器端运行。

```mermaid
graph TD
    A["用户浏览器"] --> B["Vue 3 应用层"]
    B --> C["游戏状态管理 (Vue Reactive)"]
    B --> D["组件渲染层"]
    C --> E["游戏核心引擎"]
    D --> F["武器选择组件"]
    D --> G["剑道场景组件"]
    D --> H["比分面板组件"]
    D --> I["击剑手角色组件"]
    D --> J["游戏结束组件"]
    E --> K["碰撞检测模块"]
    E --> L["规则判定模块"]
    E --> M["输入控制模块"]
```

## 2. 技术说明

- **前端框架**：Vue 3 + TypeScript + Vite
- **样式方案**：Tailwind CSS 3
- **状态管理**：Vue 3 Composition API (reactive/ref)
- **动画方案**：CSS Animations + Transitions + requestAnimationFrame
- **输入处理**：原生键盘事件监听
- **碰撞检测**：矩形区域相交算法 + 距离判定

## 3. 路由定义

| 路由 | 页面组件 | 用途 |
|-------|---------|------|
| `/` | `WeaponSelect.vue` | 武器选择页面 |
| `/game` | `GameArena.vue` | 游戏主对战页面 |

## 4. 项目目录结构

```
src/
├── components/
│   ├── WeaponSelect.vue        # 武器选择页面
│   ├── GameArena.vue           # 游戏主场景
│   ├── ScoreBoard.vue          # 比分面板
│   ├── Fencer.vue              # 击剑手组件
│   ├── GameOver.vue            # 游戏结束弹窗
│   └── PriorityIndicator.vue   # 优先权指示器
├── composables/
│   ├── useGameEngine.ts        # 游戏引擎核心逻辑
│   ├── useFencerController.ts  # 击剑手控制器
│   ├── useCollision.ts         # 碰撞检测
│   └── useGameRules.ts         # 游戏规则判定
├── types/
│   └── game.ts                 # TypeScript 类型定义
├── utils/
│   └── constants.ts            # 游戏常量配置
├── pages/
│   ├── HomePage.vue            # 首页（武器选择）
│   └── GamePage.vue            # 游戏页面
├── router/
│   └── index.ts                # 路由配置
├── App.vue
├── main.ts
└── style.css
```

## 5. 核心数据模型

### 5.1 游戏状态类型定义

```typescript
// 武器类型
type WeaponType = 'foil' | 'epee' | 'sabre';

// 玩家标识
type PlayerId = 'player1' | 'player2';

// 击剑手状态
interface FencerState {
  id: PlayerId;
  x: number;              // X坐标（基于剑道百分比）
  y: number;              // Y坐标
  facing: 'left' | 'right'; // 朝向
  isAttacking: boolean;   // 是否正在出剑
  attackProgress: number; // 出剑动作进度 0-1
  hasPriority: boolean;   // 是否有优先权（花剑用）
  score: number;          // 得分
  color: string;          // 角色颜色
}

// 武器有效部位
interface TargetArea {
  foil: string[];      // 花剑有效部位：躯干
  epee: string[];      // 重剑有效部位：全身
  sabre: string[];     // 佩剑有效部位：腰部以上
}

// 游戏状态
interface GameState {
  currentWeapon: WeaponType;
  phase: 'select' | 'playing' | 'paused' | 'ended';
  fencers: Record<PlayerId, FencerState>;
  timeRemaining: number;     // 剩余时间（秒）
  winner: PlayerId | null;
  lastHitBy: PlayerId | null;
  simultaneousHit: boolean;  // 是否同时刺中
}

// 按键映射
interface KeyMapping {
  player1: {
    forward: string;
    backward: string;
    up: string;
    down: string;
    attack: string;
  };
  player2: {
    forward: string;
    backward: string;
    up: string;
    down: string;
    attack: string;
  };
}
```

### 5.2 游戏常量配置

```typescript
// 剑道尺寸（百分比坐标系）
const PISTE_WIDTH = 100;    // 剑道宽度（X轴 0-100）
const PISTE_HEIGHT = 100;   // 剑道高度（Y轴）
const FENCER_WIDTH = 8;     // 击剑手宽度
const FENCER_HEIGHT = 20;   // 击剑手高度
const SWORD_LENGTH = 12;    // 剑长度（攻击范围）

// 游戏参数
const WIN_SCORE = 15;       // 获胜分数
const GAME_DURATION = 180;  // 比赛时长（3分钟）
const MOVE_SPEED = 0.5;     // 移动速度（每帧像素）
const ATTACK_DURATION = 300; // 出剑动作时长（毫秒）
const ATTACK_COOLDOWN = 200; // 出剑冷却时间
const HIT_DETECTION_RANGE = 5; // 刺中判定距离
```

## 6. 游戏规则判定逻辑

### 6.1 有效部位判定
- **花剑 (Foil)**：仅躯干部分为有效部位，需满足优先权规则
- **重剑 (Epee)**：全身均为有效部位，同时刺中双方各得1分
- **佩剑 (Sabre)**：腰部以上（包括头部和手臂）为有效部位

### 6.2 优先权规则（花剑专属）
- 优先权初始属于首先发起进攻的一方
- 成功格挡或对方出剑失误后，优先权转移
- 同时刺中时，仅拥有优先权的一方得分

### 6.3 胜负判定
- 任一方先达到15分立即获胜
- 时间结束后分数高者获胜
- 平局时进入加时赛，先得分者获胜（突然死亡法）
