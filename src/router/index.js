import { createRouter, createWebHistory } from 'vue-router';
import DemoPage from '../pages/DemoPage.vue';
import PieChartPage from '../pages/PieChartPage.vue';

const routes = [
  {
    path: '/',
    name: 'ProgressBar',
    component: DemoPage
  },
  {
    path: '/pie-chart',
    name: 'PieChart',
    component: PieChartPage
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;