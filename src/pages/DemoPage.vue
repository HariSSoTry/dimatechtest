<template>
  <div class="demo-page">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">Прогресс бар</h1>
      </div>

      <div class="demo-showcase">
        <CircularProgressBar
          ref="mainProgressBar"
          :value="targetValue"
          :status="selectedStatus"
          :type="selectedType"
          :size="size"
          :stroke-width="strokeWidth"
          :animation-duration="animationDuration"
          :animate-on-mount="false"
          :show-status-icon="showStatusIcon"
        />
        <div class="status-badge" :class="selectedStatus">
          {{ getStatusLabel(selectedStatus) }}
        </div>
      </div>

      <div class="settings-panel">
        <div class="settings-column">
          <div class="settings-card">
            <h2 class="settings-title">Основные</h2>
            
            <div class="settings-group">
              <div class="settings-label-row">
                <span class="settings-label">Значение</span>
                <span class="settings-value">{{ targetValue }}%</span>
              </div>
              <div class="slider-container">
                <input
                  type="range"
                  v-model.number="targetValue"
                  min="0"
                  max="100"
                  step="1"
                  class="slider"
                  :disabled="selectedStatus !== 'in-progress'"
                />
              </div>
            </div>

            <div class="settings-group">
              <span class="settings-label">Статус</span>
              <div class="button-grid">
                <button
                  v-for="status in statuses"
                  :key="status.value"
                  :class="['status-btn', status.value, { active: selectedStatus === status.value }]"
                  @click="changeStatus(status.value)"
                  :disabled="isAnimating"
                >
                  <span class="btn-icon">{{ status.icon }}</span>
                  <span class="btn-text">{{ status.label }}</span>
                </button>
              </div>
            </div>

            <div class="settings-group">
              <span class="settings-label">Тип</span>
              <div class="button-row">
                <button
                  v-for="type in types"
                  :key="type.value"
                  :class="['type-btn', { active: selectedType === type.value }]"
                  @click="selectedType = type.value"
                  :disabled="isAnimating"
                >
                  {{ type.label }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="settings-column">
          <div class="settings-card">
            <h2 class="settings-title">Вид</h2>
            
            <div class="settings-group">
              <div class="settings-label-row">
                <span class="settings-label">Размер</span>
                <span class="settings-value">{{ size }}px</span>
              </div>
              <div class="slider-container">
                <input
                  type="range"
                  v-model.number="size"
                  min="80"
                  max="160"
                  step="10"
                  class="slider"
                  :disabled="isAnimating"
                />
              </div>
            </div>

            <div class="settings-group">
              <div class="settings-label-row">
                <span class="settings-label">Толщина</span>
                <span class="settings-value">{{ strokeWidth }}px</span>
              </div>
              <div class="slider-container">
                <input
                  type="range"
                  v-model.number="strokeWidth"
                  min="6"
                  max="16"
                  step="1"
                  class="slider"
                  :disabled="isAnimating"
                />
              </div>
            </div>

            <div class="settings-group">
              <div class="settings-label-row">
                <span class="settings-label">Скорость</span>
                <span class="settings-value">{{ animationDuration }}ms</span>
              </div>
              <div class="slider-container">
                <input
                  type="range"
                  v-model.number="animationDuration"
                  min="400"
                  max="1500"
                  step="100"
                  class="slider"
                  :disabled="isAnimating"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="progress-actions">
        <button class="progress-btn progress-btn-primary" @click="startAnimation" :disabled="isAnimating">
          <svg class="btn-icon-svg" viewBox="0 0 24 24" width="16" height="16">
            <path fill="currentColor" d="M8,5.14V19.14L19,12.14L8,5.14Z" />
          </svg>
          {{ isAnimating ? '...' : 'Запустить' }}
        </button>
        <button class="progress-btn progress-btn-secondary" @click="resetProgress" :disabled="isAnimating">
          <svg class="btn-icon-svg" viewBox="0 0 24 24" width="16" height="16">
            <path fill="currentColor" d="M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z" />
          </svg>
          Сброс
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, watch } from 'vue';
import CircularProgressBar from '../components/CircularProgressBar.vue';

const mainProgressBar = ref(null);
const targetValue = ref(75);
const currentProgress = ref(0);
const selectedStatus = ref('in-progress');
const selectedType = ref('circular');
const size = ref(140);
const strokeWidth = ref(10);
const animationDuration = ref(800);
const showStatusIcon = ref(true);
const isAnimating = ref(false);

const statuses = [
  { value: 'in-progress', label: 'В процессе', icon: '⟳' },
  { value: 'success', label: 'Успех', icon: '✓' },
  { value: 'warning', label: 'Предупреждение', icon: '!' },
  { value: 'error', label: 'Ошибка', icon: '✕' }
];

const types = [
  { value: 'circular', label: 'Circular' },
  { value: 'dashboard', label: 'Dashboard' }
];

const startAnimation = async () => {
  if (isAnimating.value || !mainProgressBar.value) return;
  
  isAnimating.value = true;
  
  let animationTarget = targetValue.value;
  
  if (selectedStatus.value === 'success') {
    animationTarget = 100;
  } else if (selectedStatus.value === 'warning' || selectedStatus.value === 'error') {
    animationTarget = Math.floor(Math.random() * 80) + 10;
  }
  
  if (mainProgressBar.value) {
    mainProgressBar.value.resetProgress();
  }
  
  const originalStatus = selectedStatus.value;
  selectedStatus.value = 'in-progress';
  
  await nextTick();
  
  if (mainProgressBar.value) {
    await mainProgressBar.value.animateProgress(animationTarget, () => {
      selectedStatus.value = originalStatus;
      currentProgress.value = animationTarget;
      isAnimating.value = false;
    });
  }
};

const resetProgress = () => {
  if (isAnimating.value) return;
  
  currentProgress.value = 0;
  targetValue.value = 75;
  selectedStatus.value = 'in-progress';
  selectedType.value = 'circular';
  size.value = 140;
  strokeWidth.value = 10;
  animationDuration.value = 800;
  showStatusIcon.value = true;
  
  if (mainProgressBar.value) {
    mainProgressBar.value.resetProgress();
  }
};

const changeStatus = (status) => {
  if (isAnimating.value) return;
  selectedStatus.value = status;
  
  if (status === 'success') {
    targetValue.value = 100;
  } else if (status === 'in-progress') {
    targetValue.value = 75;
  }
};

const getStatusLabel = (status) => {
  const statusMap = {
    'in-progress': 'В процессе',
    'success': 'Успех',
    'warning': 'Предупреждение',
    'error': 'Ошибка'
  };
  return statusMap[status] || status;
};

watch(selectedStatus, (newStatus) => {
  if (newStatus !== 'in-progress') {
    showStatusIcon.value = true;
  }
});

onMounted(() => {
  currentProgress.value = targetValue.value;
});
</script>

<style scoped>
@import '../styles/variables.css';

.demo-page {
  min-height: 100vh;
  background: var(--color-white);
  font-family: var(--font-family);
  display: flex;
  flex-direction: column;
  padding: 0;
  margin: 0;
}

@media (max-width: 768px) {
  .demo-page .page-header {
    padding: var(--space-2) 0 var(--space-3);
    margin-bottom: var(--space-4);
  }
  
  .demo-page .page-title {
    font-size: var(--font-size-5xl);
    line-height: 34px;
  }
}

@media (max-width: 480px) {
  .demo-page .page-header {
    padding: var(--space-1) 0 var(--space-2);
    margin-bottom: var(--space-4);
  }
  
  .demo-page .page-title {
    font-size: var(--font-size-4xl);
    line-height: 30px;
  }
}

.demo-showcase {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-bottom: var(--space-4);
  padding: var(--space-2);
  height: 200px;
  min-height: 180px;
  height: auto;
}

.status-badge {
  margin-top: var(--space-2);
  padding: 4px 16px;
  border-radius: var(--radius-full);
  font-size: var(--font-size-sm);
  font-weight: 600;
  letter-spacing: 0.3px;
}

.status-badge.in-progress {
  background: var(--color-info-light);
  color: var(--color-info-dark);
}

.status-badge.success {
  background: var(--color-success-light);
  color: var(--color-success-dark);
}

.status-badge.warning {
  background: var(--color-warning-light);
  color: var(--color-warning-dark);
}

.status-badge.error {
  background: var(--color-error-light);
  color: var(--color-error-dark);
}

.settings-panel {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-5);
  margin-bottom: var(--space-4);
  width: 100%;
}

.settings-column {
  min-width: 0;
  width: 100%;
}

.progress-actions {
  display: flex;
  gap: var(--space-3);
  justify-content: center;
  margin-top: var(--space-2);
  padding-top: var(--space-3);
  border-top: 1px solid var(--border-color);
}

.progress-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-5);
  border: none;
  border-radius: var(--radius-md);
  font-weight: 600;
  font-size: var(--font-size-sm);
  line-height: 18px;
  cursor: pointer;
  transition: all var(--transition-fast);
  min-width: 110px;
}

.progress-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.progress-btn-primary {
  background: var(--color-primary);
  color: var(--color-white);
}

.progress-btn-primary:hover:not(:disabled) {
  background: var(--color-primary-hover);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(27, 132, 255, 0.25);
}

.progress-btn-secondary {
  background: var(--color-white);
  color: var(--color-gray-600);
  border: 1px solid var(--border-light);
}

.progress-btn-secondary:hover:not(:disabled) {
  background: var(--color-gray-50);
  border-color: var(--color-gray-300);
  transform: translateY(-1px);
}

.btn-icon-svg {
  width: 16px;
  height: 16px;
}

@media (max-width: 900px) {
  .settings-panel {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }
  
  .progress-actions {
    order: 2;
  }
}

@media (max-width: 768px) {
  .demo-showcase {
    margin-bottom: var(--space-4);
    padding: var(--space-2);
    min-height: 160px;
  }
  
  .status-badge {
    padding: 4px 14px;
    font-size: var(--font-size-xs);
  }
  
  .progress-actions {
    gap: var(--space-3);
  }
  
  .progress-btn {
    flex: 1;
    min-width: 0;
    padding: var(--space-2) var(--space-4);
  }
}

@media (max-width: 480px) {
  .demo-showcase {
    margin-bottom: var(--space-4);
    padding: var(--space-1);
    min-height: 140px;
  }
  
  .status-badge {
    margin-top: 6px;
    padding: 3px 12px;
    font-size: 11px;
  }
  
  .progress-actions {
    flex-direction: column;
    gap: var(--space-2);
    margin-top: var(--space-1);
    padding-top: var(--space-3);
  }
  
  .progress-btn {
    width: 100%;
    padding: var(--space-2) var(--space-4);
  }
}

@media (max-width: 360px) {
  .demo-showcase {
    min-height: 120px;
  }
}
</style>