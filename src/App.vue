<template>
  <div id="app">
    <nav class="main-nav">
      <div class="nav-container">
        <div class="nav-content">
          <router-link to="/" class="nav-link" :class="{ 'router-link-active': $route.path === '/' }">
            Прогресс бар
          </router-link>
          <router-link to="/pie-chart" class="nav-link" :class="{ 'router-link-active': $route.path === '/pie-chart' }">
            Круговая диаграмма
          </router-link>
        </div>
      </div>
    </nav>
    <router-view />
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router';
const $route = useRoute();
</script>

<style>
@import './styles/main.css';

/* ========== ТОЛЬКО СТИЛИ НАВИГАЦИИ ========== */
.main-nav {
  background: var(--color-white);
  border-bottom: 1px solid var(--border-color);
}

.nav-container {
  max-width: var(--container-max-width);
  margin: 0 auto;
  padding: 0 var(--container-padding-desktop);
}

.nav-content {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 60px;
  height: 69px;
  border-bottom: 1px solid var(--border-color);
}

.nav-link {
  color: var(--color-gray-400);
  text-decoration: none;
  font-weight: 500;
  font-size: var(--font-size-xl);
  line-height: 24px;
  position: relative;
  transition: color var(--transition-fast);
}

.nav-link:hover {
  color: var(--color-primary);
}

.nav-link.router-link-active {
  color: var(--color-primary);
  font-weight: 600;
}

.nav-link.router-link-active::after {
  content: '';
  position: absolute;
  bottom: -24px;
  left: 0;
  width: 100%;
  height: 3px;
  background: var(--color-primary);
  border-radius: 3px 3px 0 0;
}

@media (max-width: 768px) {
  .nav-container {
    padding: 0 var(--container-padding-tablet);
  }
  
  .nav-content {
    gap: 40px;
  }
}

@media (max-width: 480px) {
  .nav-content {
    gap: 20px;
  }
  
  .nav-link {
    font-size: var(--font-size-md);
  }
  
  .nav-link.router-link-active::after {
    bottom: -21px;
    height: 2px;
  }
}
</style>