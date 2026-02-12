<template>
  <div class="circular-progress-bar" :class="[status, type]" :style="{ width: size + 'px', height: size + 'px' }">
    <svg
      class="progress-svg"
      :width="size"
      :height="size"
      :viewBox="`0 0 ${size} ${size}`"
    >
      <circle
        v-if="type === 'circular'"
        class="progress-bg"
        :cx="center"
        :cy="center"
        :r="radius"
        :stroke-width="strokeWidth"
        fill="transparent"
      />
      
      <circle
        v-if="type === 'dashboard'"
        class="progress-bg dashboard-bg"
        :cx="center"
        :cy="center"
        :r="radius"
        :stroke-width="strokeWidth"
        fill="transparent"
        :stroke-dasharray="circumference * 0.75"
        stroke-dashoffset="0"
        :path-length="circumference"
      />
      
      <circle
        class="progress-circle"
        ref="progressCircle"
        :cx="center"
        :cy="center"
        :r="radius"
        :stroke-width="strokeWidth"
        fill="transparent"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="dashOffset"
        :stroke="progressColor"
        stroke-linecap="round"
        :path-length="circumference"
      />
    </svg>
    
    <div class="progress-content">
      <div v-if="status === 'success' && showStatusIcon" class="status-icon success">
        <svg class="checkmark" :width="iconSize" :height="iconSize" viewBox="0 0 52 52">
          <path class="checkmark-check" fill="none" d="M16 26.5L22.5 33L36 19" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      
      <div v-else-if="status === 'warning' && showStatusIcon" class="status-icon warning">
        <svg class="warning-icon" :width="iconSize" :height="iconSize" viewBox="0 0 52 52">
          <path class="warning-exclamation" fill="none" d="M26 12V28M26 36V36" stroke-linecap="round" stroke-linejoin="round"/>
          <circle class="warning-dot" cx="26" cy="40" r="2" fill="currentColor"/>
        </svg>
      </div>
      
      <div v-else-if="status === 'error' && showStatusIcon" class="status-icon error">
        <svg class="error-icon" :width="iconSize" :height="iconSize" viewBox="0 0 52 52">
          <path class="error-cross" d="M20 20L32 32M32 20L20 32" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      
      <div v-else class="progress-value" :style="{ fontSize: progressValueFontSize + 'px' }">
        {{ Math.round(animatedValue) }}<span v-if="animatedValue < 100">%</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue';

const props = defineProps({
  value: {
    type: Number,
    default: 0,
    validator: (value) => value >= 0 && value <= 100
  },
  size: {
    type: Number,
    default: 120
  },
  strokeWidth: {
    type: Number,
    default: 10
  },
  status: {
    type: String,
    default: 'in-progress',
    validator: (value) => ['in-progress', 'success', 'warning', 'error'].includes(value)
  },
  type: {
    type: String,
    default: 'circular',
    validator: (value) => ['circular', 'dashboard'].includes(value)
  },
  animationDuration: {
    type: Number,
    default: 1000
  },
  animateOnMount: {
    type: Boolean,
    default: false
  },
  showStatusIcon: {
    type: Boolean,
    default: true
  }
});

const animatedValue = ref(0);
const progressCircle = ref(null);
const isAnimating = ref(false);
const animationFrameId = ref(null);

const center = computed(() => props.size / 2);
const radius = computed(() => props.size / 2 - props.strokeWidth / 2);
const circumference = computed(() => 2 * Math.PI * radius.value);
const iconSize = computed(() => props.size * 0.3);

// Раздельная логика для circular и dashboard
const dashOffset = computed(() => {
  const progress = animatedValue.value / 100;
  
  if (props.type === 'dashboard') {
    // Dashboard: заполняем только 75% окружности
    return circumference.value * (1 - progress * 0.75);
  } else {
    // Circular: полная окружность 360°
    return circumference.value * (1 - progress);
  }
});

const progressColor = computed(() => {
  if (props.status !== 'in-progress') {
    const statusColors = {
      'success': '#22c55e',
      'warning': '#f59e0b',
      'error': '#ef4444'
    };
    return statusColors[props.status];
  }
  
  const progress = animatedValue.value / 100;
  
  const startColor = { r: 185, g: 28, b: 28 };
  const middleColor = { r: 234, g: 88, b: 12 };
  const endColor = { r: 34, g: 197, b: 94 };
  
  let r, g, b;
  
  if (progress < 0.5) {
    const localProgress = progress * 2;
    r = Math.round(startColor.r + (middleColor.r - startColor.r) * localProgress);
    g = Math.round(startColor.g + (middleColor.g - startColor.g) * localProgress);
    b = Math.round(startColor.b + (middleColor.b - startColor.b) * localProgress);
  } else {
    const localProgress = (progress - 0.5) * 2;
    r = Math.round(middleColor.r + (endColor.r - middleColor.r) * localProgress);
    g = Math.round(middleColor.g + (endColor.g - middleColor.g) * localProgress);
    b = Math.round(middleColor.b + (endColor.b - middleColor.b) * localProgress);
  }
  
  return `rgb(${r}, ${g}, ${b})`;
});

const animateProgress = (targetValue = props.value, onComplete = null) => {
  stopAnimation();
  
  isAnimating.value = true;
  const startValue = 0;
  const startTime = performance.now();
  const duration = props.animationDuration;
  
  animatedValue.value = startValue;
  
  if (progressCircle.value) {
    progressCircle.value.style.transition = 'stroke-dashoffset 0s linear, stroke 0s linear';
  }
  
  const animate = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    
    animatedValue.value = startValue + (targetValue - startValue) * easeProgress;
    
    if (progress < 1) {
      animationFrameId.value = requestAnimationFrame(animate);
    } else {
      animatedValue.value = targetValue;
      isAnimating.value = false;
      
      if (progressCircle.value) {
        progressCircle.value.style.transition = `stroke-dashoffset 0.3s ease, stroke 0.5s ease`;
      }
      
      if (onComplete) onComplete();
    }
  };
  
  animationFrameId.value = requestAnimationFrame(animate);
};

const stopAnimation = () => {
  if (animationFrameId.value) {
    cancelAnimationFrame(animationFrameId.value);
    animationFrameId.value = null;
  }
  isAnimating.value = false;
};

const resetProgress = () => {
  stopAnimation();
  animatedValue.value = 0;
  if (progressCircle.value) {
    progressCircle.value.style.transition = 'stroke 0s linear';
  }
};

const setValue = (value) => {
  stopAnimation();
  animatedValue.value = value;
};

const progressValueFontSize = computed(() => {
  // Базовый размер 24px при размере 120px
  const baseSize = 24;
  const baseProgressSize = 120;
  return Math.round((props.size / baseProgressSize) * baseSize);
});

watch(() => props.value, (newValue) => {
  if (!isAnimating.value) {
    animatedValue.value = newValue;
  }
});

watch(() => props.status, () => {
  if (!isAnimating.value && progressCircle.value) {
    progressCircle.value.style.transition = `stroke 0.5s ease`;
  }
});

onMounted(() => {
  if (props.animateOnMount) {
    nextTick(() => {
      animateProgress();
    });
  } else {
    animatedValue.value = props.value;
  }
});

defineExpose({
  animateProgress,
  stopAnimation,
  resetProgress,
  setValue
});
</script>

<style scoped>
.circular-progress-bar {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.progress-svg {
  transform: rotate(-90deg);
}

.circular .progress-svg {
  transform: rotate(-90deg);
}

.dashboard .progress-svg {
  transform: rotate(135deg);
}

.progress-bg {
  stroke: #e5e7eb;
}

.dashboard .dashboard-bg {
  stroke: #e5e7eb;
  stroke-dasharray: v-bind('circumference * 0.75');
  opacity: 0.3;
}

.progress-circle {
  stroke-linecap: round;
  transform-origin: center;
  transition: stroke-dashoffset 0.05s linear, stroke 0.5s ease;
}

.progress-content {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.progress-value {
  font-weight: 700;
  color: #1f2937;
  transition: all 0.3s ease;
  line-height: 1.2;
}

.status-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transform: scale(0.5);
  animation: iconAppear 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
}

@keyframes iconAppear {
  0% {
    opacity: 0;
    transform: scale(0.5);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

.checkmark-check {
  stroke: #22c55e;
  stroke-width: 4;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 30;
  stroke-dashoffset: 30;
  animation: strokeDraw 0.5s cubic-bezier(0.65, 0, 0.45, 1) forwards 0.2s;
}

.warning-exclamation {
  stroke: #f59e0b;
  stroke-width: 4;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 25;
  stroke-dashoffset: 25;
  animation: strokeDraw 0.4s cubic-bezier(0.65, 0, 0.45, 1) forwards 0.2s;
}

.warning-dot {
  fill: #f59e0b;
  opacity: 0;
  animation: dotAppear 0.3s ease forwards 0.6s;
}

.error-cross {
  stroke: #ef4444;
  stroke-width: 4;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 28;
  stroke-dashoffset: 28;
  animation: strokeDraw 0.5s cubic-bezier(0.65, 0, 0.45, 1) forwards 0.2s;
}

@keyframes strokeDraw {
  100% {
    stroke-dashoffset: 0;
  }
}

@keyframes dotAppear {
  0% {
    opacity: 0;
    transform: scale(0);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

.in-progress .progress-value {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}
</style>