import { createRouter, createWebHistory } from 'vue-router';
import HomePage from '@/pages/HomePage.vue';
import GamePage from '@/pages/GamePage.vue';
import TrainingPage from '@/pages/TrainingPage.vue';

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomePage,
  },
  {
    path: '/game',
    name: 'game',
    component: GamePage,
  },
  {
    path: '/training',
    name: 'training',
    component: TrainingPage,
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
