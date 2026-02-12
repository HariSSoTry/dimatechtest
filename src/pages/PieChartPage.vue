<template>
  <div class="pie-chart-page">
    <div class="container">
      <div class="page-header">
        <h1 class="page-title">Круговая диаграмма</h1>
      </div>

      <div class="content-wrapper">
        <div class="left-column">
          <div class="sectors-container">
            <div v-for="(sector, index) in sectors" :key="index" class="sector-item">
              <div class="sector-info">
                <span class="sector-name">{{ sector.label }}</span>
                <span class="sector-divider"></span>
                <span class="sector-value">{{ sector.value }}%</span>
                <span class="sector-divider"></span>
                <span class="sector-color" :style="{ backgroundColor: sector.color }"></span>
              </div>
              <div class="sector-actions">
                <button class="sector-edit-btn" @click="openEditModal(index)">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M12.2178 5.94399L14.0953 4.09796C15.1323 3.07843 16.8135 3.07843 17.8504 4.09796L19.7279 5.94399C20.7648 6.96352 20.7648 8.61651 19.7279 9.63604L17.8504 11.4821M12.2178 5.94399L4.56463 13.4688C4.1365 13.8897 3.86755 14.4419 3.80237 15.0338L3.34134 19.2201C3.24381 20.1057 4.05713 20.8251 4.9425 20.6363L8.77269 19.82C9.27079 19.7138 9.72729 19.4689 10.0877 19.1146L17.8504 11.4821M12.2178 5.94399L17.8504 11.4821M15.0341 20.4932H20.6667" 
                      stroke="#99A1B7" stroke-width="1.5" stroke-linecap="round"/>
                  </svg>
                </button>
                <button class="sector-delete-btn" @click="deleteSector(index)">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M16 6.5L15.4558 3.86754C15.1836 3.05086 14.4193 2.5 13.5585 2.5H10.4415C9.58066 2.5 8.81638 3.05086 8.54415 3.86754L8 6.5M6 7.3V8C6 8 6 10.0552 6 11.0823V17.5C6 19.7091 7.79086 21.5 10 21.5H14C16.2091 21.5 18 19.7091 18 17.5V11.0823C18 10.0552 18 8 18 8V7.3M3.75 6.5H20.25" 
                      stroke="#99A1B7" stroke-width="1.5" stroke-linecap="round"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <button class="add-sector-btn" @click="openAddModal">
            Добавить сектор
          </button>
        </div>

        <div class="right-column">
          <div class="chart-wrapper">
            <div class="chart-container">
              <Pie 
                v-if="chartData.datasets[0].data.length > 0"
                :data="chartData" 
                :options="chartOptions"
              />
            </div>
          </div>

          <div class="legend-container">
            <div v-for="(sector, index) in sectors" :key="index" class="legend-item">
              <span class="legend-color" :style="{ backgroundColor: sector.color }"></span>
              <span class="legend-label">{{ sector.label }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="isModalOpen" class="modal-overlay" @click.self="closeModal">
      <div class="modal">
        <h2 class="modal-title">{{ isEditing ? 'Редактирование сектора' : 'Добавление сектора' }}</h2>
        
        <div class="input-field">
          <span class="input-title">Наименование</span>
          <input 
            type="text" 
            v-model="formData.label" 
            placeholder="Введите название"
            class="input-text"
          />
        </div>

        <div class="input-field">
          <span class="input-title">Значение</span>
          <input 
            type="number" 
            v-model.number="formData.value" 
            placeholder="0-100"
            min="1"
            max="100"
            class="input-text"
          />
        </div>

        <div class="color-picker-section">
          <div class="selected-color-field" :class="{ 'active': isColorPickerOpen }" @click="toggleColorPicker">
            <span class="input-title">Цвет</span>
            <div class="color-selector">
              <span class="color-name">{{ getColorName(formData.color) }}</span>
              <span class="color-circle" :style="{ backgroundColor: formData.color }"></span>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" :class="{ 'rotated': isColorPickerOpen }">
                <path d="M4 10L8 6L12 10" stroke="#99A1B7" stroke-width="1.3" stroke-linecap="round"/>
              </svg>
            </div>
          </div>

          <div class="color-picker" v-show="isColorPickerOpen">
            <div 
              class="colorspace" 
              ref="colorspaceRef"
              @click="updateColorFromColorspace"
              @mousedown="startColorspaceDrag"
              :style="{ 
                background: `linear-gradient(90deg, rgba(255,255,255,1) 0%, ${hueColor} 100%),
                           linear-gradient(0deg, #000000 0%, rgba(0,0,0,0) 100%)`
              }"
            >
              <div 
                class="colorspace-marker" 
                :style="{ 
                  left: colorspaceX + '%', 
                  top: colorspaceY + '%',
                  backgroundColor: formData.color
                }"
              ></div>
            </div>
            
            <div class="color-controls">
              <div class="color-preview" :style="{ backgroundColor: formData.color }"></div>
              
              <div class="sliders">
                <div class="slider-container">
                  <div class="hue-slider" @click="updateHueFromClick" @mousedown="startHueDrag">
                    <div class="slider-track hue-gradient"></div>
                    <div class="slider-thumb" :style="{ left: (huePosition / 360 * 100) + '%' }"></div>
                  </div>
                </div>
                <div class="slider-container">
                  <div class="saturation-slider" @click="updateSaturationFromClick" @mousedown="startSaturationDrag">
                    <div class="slider-track saturation-gradient" :style="{ background: saturationGradient }"></div>
                    <div class="slider-thumb" :style="{ left: saturationPosition + '%' }"></div>
                  </div>
                </div>
              </div>
            </div>

            <div class="hex-field">
              <div class="field-master">
                <input 
                  type="text" 
                  v-model="hexInput" 
                  @input="updateColorFromHex"
                  @blur="validateHex"
                  class="hex-input"
                  placeholder="#000000"
                />
                <div class="hex-icon">
                  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                    <rect x="4" y="4" width="12" height="12" rx="2" stroke="#9CA3AF" stroke-width="1.5"/>
                    <path d="M7 7H13V13H7V7Z" fill="#9CA3AF" fill-opacity="0.2"/>
                  </svg>
                </div>
              </div>
              <span class="hex-label">HEX</span>
              <div class="color-preview-small" :style="{ backgroundColor: formData.color }"></div>
            </div>
          </div>
        </div>

        <button 
          class="modal-action-btn" 
          @click="saveSector"
          :disabled="!isFormValid"
        >
          {{ isEditing ? 'Обновить сектор' : 'Добавить сектор' }}
        </button>
      </div>
    </div>

    <div v-if="isWarningModalOpen" class="modal-overlay" @click.self="isWarningModalOpen = false">
      <div class="modal warning-modal">
        <div class="warning-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
            <path d="M12 22C17.523 22 22 17.523 22 12C22 6.477 17.523 2 12 2C6.477 2 2 6.477 2 12C2 17.523 6.477 22 12 22Z" 
              stroke="#FF9800" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M12 8V12M12 16H12.01" stroke="#FF9800" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <h3 class="warning-title">{{ warningTitle }}</h3>
        <p class="warning-message">{{ warningMessage }}</p>
        <div class="warning-actions">
          <button class="modal-action-btn warning-btn" @click="isWarningModalOpen = false">
            Понятно
          </button>
        </div>
      </div>
    </div>

    <div v-if="isDeleteConfirmOpen" class="modal-overlay" @click.self="cancelDelete">
      <div class="modal confirm-modal">
        <div class="confirm-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
            <path d="M12 22C17.523 22 22 17.523 22 12C22 6.477 17.523 2 12 2C6.477 2 2 6.477 2 12C2 17.523 6.477 22 12 22Z" 
              stroke="#FF6384" stroke-width="1.5"/>
            <path d="M12 8V12M12 16H12.01" stroke="#FF6384" stroke-width="1.5" stroke-linecap="round"/>
            <path d="M15 9L9 15M9 9L15 15" stroke="#FF6384" stroke-width="1.5" stroke-linecap="round"/>
          </svg>
        </div>
        <h3 class="confirm-title">Подтверждение удаления</h3>
        <p class="confirm-message">Вы уверены, что хотите удалить этот сектор?</p>
        <div class="confirm-actions">
          <button class="modal-action-btn confirm-btn delete-btn" @click="confirmDelete">
            Удалить
          </button>
          <button class="modal-action-btn confirm-btn cancel-btn" @click="cancelDelete">
            Отмена
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive, watch, onMounted, onUnmounted } from 'vue';
import { Pie } from 'vue-chartjs';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

const isModalOpen = ref(false);
const isEditing = ref(false);
const editingIndex = ref(null);

const isColorPickerOpen = ref(false);

const formData = reactive({
  label: '',
  value: 25,
  color: '#4BC0C0'
});

const hexInput = ref('#4BC0C0');

const huePosition = ref(176); // 0-360
const saturationPosition = ref(50); // 0-100
const brightnessPosition = ref(50); // 0-100
const isDraggingHue = ref(false);
const isDraggingSaturation = ref(false);
const isDraggingColorspace = ref(false);
const colorspaceRef = ref(null);
const isWarningModalOpen = ref(false);
const warningMessage = ref('');
const warningTitle = ref('Предупреждение');
const isDeleteConfirmOpen = ref(false);
const deleteIndex = ref(null);

const colorspaceX = ref(50);
const colorspaceY = ref(50);

const openWarningModal = (message, title = 'Предупреждение') => {
  warningMessage.value = message;
  warningTitle.value = title;
  isWarningModalOpen.value = true;
};

const confirmDelete = () => {
  if (deleteIndex.value !== null) {
    sectors.value.splice(deleteIndex.value, 1);
    
    if (isEditing.value && editingIndex.value === deleteIndex.value) {
      closeModal();
    }
    
    deleteIndex.value = null;
    isDeleteConfirmOpen.value = false;
  }
};

const cancelDelete = () => {
  isDeleteConfirmOpen.value = false;
  deleteIndex.value = null;
};

const sectors = ref([
  { label: 'Сектор-1', value: 25, color: '#4BC0C0' },
  { label: 'Сектор-2', value: 35, color: '#FFCD56' },
  { label: 'Сектор-3', value: 40, color: '#FF6384' }
]);

const colorPalette = [
  '#4BC0C0', // Бирюзовый
  '#FFCD56', // Желтый
  '#FF6384', // Розовый
  '#36A2EB', // Синий
  '#9966FF', // Пурпурный
  '#7A63FF', // Фиолетовый
  '#FF9900', // Оранжевый
  '#32CD32', // Салатовый
  '#FF1493', // Ярко-розовый
  '#FF4500', // Оранжево-красный
  '#9ACD32', // Желто-зеленый
  '#40E0D0', // Бирюзовый
  '#1E90FF', // Синий
  '#FF8C00', // Темно-оранжевый
  '#D2691E'  // Оранжевый
];

const isFormValid = computed(() => {
  return formData.label.trim() !== '' && 
         formData.value > 0 && 
         formData.value <= 100 && 
         formData.color;
});

const chartData = computed(() => {
  return {
    labels: sectors.value.map(s => s.label),
    datasets: [
      {
        backgroundColor: sectors.value.map(s => s.color),
        data: sectors.value.map(s => s.value),
        borderWidth: 2,
        borderColor: '#FFFFFF',
        hoverOffset: 10
      }
    ]
  };
});

const chartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      callbacks: {
        label: (context) => {
          const label = context.label || '';
          const value = context.raw || 0;
          const total = context.dataset.data.reduce((a, b) => a + b, 0);
          const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
          return `${label}: ${value} (${percentage}%)`;
        }
      }
    }
  },
  cutout: '0%',
  layout: {
    padding: 0
  }
};

// Цвет для оттенка (Hue)
const hueColor = computed(() => {
  return `hsl(${huePosition.value}, 100%, 50%)`;
});

// Градиент для слайдера
const saturationGradient = computed(() => {
  return `linear-gradient(90deg, 
    hsl(${huePosition.value}, 0%, 50%) 0%, 
    hsl(${huePosition.value}, 100%, 50%) 100%)`;
});

const getRandomColor = () => {
  const usedColors = sectors.value.map(s => s.color);
  const availableColors = colorPalette.filter(color => !usedColors.includes(color));
  if (availableColors.length > 0) {
    return availableColors[Math.floor(Math.random() * availableColors.length)];
  }
  return colorPalette[Math.floor(Math.random() * colorPalette.length)];
};

// Конвертация HSV в HEX
const hsvToHex = (h, s, v) => {
  s = s / 100;
  v = v / 100;
  const i = Math.floor(h / 60);
  const f = h / 60 - i;
  const p = v * (1 - s);
  const q = v * (1 - f * s);
  const t = v * (1 - (1 - f) * s);
  
  let r, g, b;
  switch (i % 6) {
    case 0: r = v; g = t; b = p; break;
    case 1: r = q; g = v; b = p; break;
    case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break;
    case 4: r = t; g = p; b = v; break;
    case 5: r = v; g = p; b = q; break;
  }
  
  const toHex = (c) => {
    const hex = Math.round(c * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };
  
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
};

// Конвертация HEX в HSV
const hexToHsv = (hex) => {
  hex = hex.replace(/^#/, '');
  
  let r, g, b;
  if (hex.length === 3) {
    r = parseInt(hex[0] + hex[0], 16);
    g = parseInt(hex[1] + hex[1], 16);
    b = parseInt(hex[2] + hex[2], 16);
  } else {
    r = parseInt(hex.substring(0, 2), 16);
    g = parseInt(hex.substring(2, 4), 16);
    b = parseInt(hex.substring(4, 6), 16);
  }
  
  r /= 255;
  g /= 255;
  b /= 255;
  
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  
  let h = 0;
  if (delta !== 0) {
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = ((b - r) / delta) + 2;
    else h = ((r - g) / delta) + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  
  const s = max === 0 ? 0 : (delta / max) * 100;
  const v = max * 100;
  
  return { h, s, v };
};

const updateColorFromControls = () => {
  const h = huePosition.value;
  const s = saturationPosition.value;
  const v = brightnessPosition.value;
  formData.color = hsvToHex(h, s, v);
  hexInput.value = formData.color;
  
  colorspaceX.value = s;
  colorspaceY.value = 100 - v;
};

const updateColorFromColorspace = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
  const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
  
  colorspaceX.value = (x / rect.width) * 100;
  colorspaceY.value = (y / rect.height) * 100;
  
  saturationPosition.value = colorspaceX.value;
  brightnessPosition.value = 100 - colorspaceY.value;
  
  updateColorFromControls();
};

// Обновление цвета из HEX
const updateColorFromHex = () => {
  let hex = hexInput.value;
  if (!hex.startsWith('#')) hex = '#' + hex;
  
  if (/^#[0-9A-Fa-f]{6}$/.test(hex) || /^#[0-9A-Fa-f]{3}$/.test(hex)) {
    if (hex.length === 4) {
      hex = '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3];
    }
    
    formData.color = hex.toUpperCase();
    
    const { h, s, v } = hexToHsv(formData.color);
    huePosition.value = h;
    saturationPosition.value = s;
    brightnessPosition.value = v;
    colorspaceX.value = s;
    colorspaceY.value = 100 - v;
  }
};

// Валидация HEX
const validateHex = () => {
  if (!/^#?[0-9A-Fa-f]{6}$/.test(hexInput.value) && !/^#?[0-9A-Fa-f]{3}$/.test(hexInput.value)) {
    hexInput.value = formData.color;
  } else {
    updateColorFromHex();
  }
};

const startHueDrag = (e) => {
  isDraggingHue.value = true;
  updateHuePosition(e);
};

const updateHueFromClick = (e) => {
  updateHuePosition(e);
};

const updateHuePosition = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
  const percentage = x / rect.width;
  huePosition.value = percentage * 360;
  updateColorFromControls();
};

const startSaturationDrag = (e) => {
  isDraggingSaturation.value = true;
  updateSaturationPosition(e);
};

const updateSaturationFromClick = (e) => {
  updateSaturationPosition(e);
};

const updateSaturationPosition = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
  const percentage = (x / rect.width) * 100;
  saturationPosition.value = percentage;
  colorspaceX.value = percentage;
  updateColorFromControls();
};

const startColorspaceDrag = (e) => {
  isDraggingColorspace.value = true;
  updateColorFromColorspace(e);
};

const handleMouseMove = (e) => {
  if (isDraggingHue.value) {
    const slider = document.querySelector('.hue-slider');
    if (slider) {
      const rect = slider.getBoundingClientRect();
      const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
      const percentage = x / rect.width;
      huePosition.value = percentage * 360;
      updateColorFromControls();
    }
  }
  
  if (isDraggingSaturation.value) {
    const slider = document.querySelector('.saturation-slider');
    if (slider) {
      const rect = slider.getBoundingClientRect();
      const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
      const percentage = (x / rect.width) * 100;
      saturationPosition.value = percentage;
      colorspaceX.value = percentage;
      updateColorFromControls();
    }
  }
  
  if (isDraggingColorspace.value && colorspaceRef.value) {
    const rect = colorspaceRef.value.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));
    
    colorspaceX.value = (x / rect.width) * 100;
    colorspaceY.value = (y / rect.height) * 100;
    
    saturationPosition.value = colorspaceX.value;
    brightnessPosition.value = 100 - colorspaceY.value;
    
    updateColorFromControls();
  }
};

const handleMouseUp = () => {
  isDraggingHue.value = false;
  isDraggingSaturation.value = false;
  isDraggingColorspace.value = false;
};

const getColorName = (hex) => {
  const colorMap = {
    '#4BC0C0': 'Бирюзовый',
    '#FFCD56': 'Желтый',
    '#FF6384': 'Розовый',
    '#7A63FF': 'Фиолетовый',
    '#36A2EB': 'Синий',
    '#9966FF': 'Пурпурный',
    '#FF0000': 'Красный',
    '#00FF00': 'Зеленый',
    '#0000FF': 'Синий',
    '#FFFF00': 'Желтый',
    '#FF00FF': 'Розовый',
    '#00FFFF': 'Голубой',
    '#000000': 'Черный',
    '#FFFFFF': 'Белый',
    '#FF9900': 'Оранжевый',
    '#9900FF': 'Фиолетовый',
    '#32CD32': 'Салатовый',
    '#FF1493': 'Ярко-розовый',
    '#FF4500': 'Оранжево-красный',
    '#FF8C00': 'Темно-оранжевый',
    '#9ACD32': 'Желто-зеленый',
    '#40E0D0': 'Бирюзовый',
    '#1E90FF': 'Синий',
    '#DC143C': 'Красный',
    '#FFD700': 'Золотой',
    '#C0C0C0': 'Серебряный',
    '#8B4513': 'Коричневый',
    '#4B0082': 'Индиго',
    '#2E8B57': 'Зеленый',
    '#4682B4': 'Синий',
    '#D2691E': 'Оранжевый'
  };
  
  const upperHex = hex.toUpperCase();
  return colorMap[upperHex] || 'Пользовательский';
};

const toggleColorPicker = () => {
  isColorPickerOpen.value = !isColorPickerOpen.value;
};

const openAddModal = () => {
  isEditing.value = false;  
  editingIndex.value = null;
  resetForm();              
  isModalOpen.value = true;
  isColorPickerOpen.value = false;
};

const openEditModal = (index) => {
  const sector = sectors.value[index];
  formData.label = sector.label;
  formData.value = sector.value;
  formData.color = sector.color;
  
  const { h, s, v } = hexToHsv(sector.color);
  huePosition.value = h;
  saturationPosition.value = s;
  brightnessPosition.value = v;
  colorspaceX.value = s;
  colorspaceY.value = 100 - v;
  hexInput.value = sector.color;
  
  isEditing.value = true;
  editingIndex.value = index;
  isModalOpen.value = true;
  isColorPickerOpen.value = false;
};

const saveSector = () => {
  if (!isFormValid.value) return;

  if (isEditing.value) {
    sectors.value[editingIndex.value] = { ...formData };
  } else {
    const total = sectors.value.reduce((sum, s) => sum + s.value, 0);
    const newTotal = total + formData.value;

    if (newTotal > 100) {
      openWarningModal('Сумма всех значений не может превышать 100%', 'Ошибка добавления');
      return;
    }
    
    sectors.value.push({ ...formData });
  }

  closeModal();
};

const deleteSector = (index) => {
  deleteIndex.value = index;
  isDeleteConfirmOpen.value = true;
};

const closeModal = () => {
  isModalOpen.value = false;
  isEditing.value = false;
  editingIndex.value = null;
  isColorPickerOpen.value = false;
  resetForm();
};

const resetForm = () => {
  formData.label = '';
  formData.value = 25;
  
  if (!isEditing.value) {
    const randomColor = getRandomColor();
    formData.color = randomColor;
    hexInput.value = randomColor;
    
    const { h, s, v } = hexToHsv(randomColor);
    huePosition.value = h;
    saturationPosition.value = s;
    brightnessPosition.value = v;
    colorspaceX.value = s;
    colorspaceY.value = 100 - v;
  } else {
    formData.color = '#4BC0C0';
    hexInput.value = '#4BC0C0';
    huePosition.value = 176;
    saturationPosition.value = 50;
    brightnessPosition.value = 50;
    colorspaceX.value = 50;
    colorspaceY.value = 50;
  }
};

watch(isModalOpen, (newValue) => {
  if (newValue) {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }
});

onMounted(() => {
  window.addEventListener('mousemove', handleMouseMove);
  window.addEventListener('mouseup', handleMouseUp);
});

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMove);
  window.removeEventListener('mouseup', handleMouseUp);
});
</script>

<style scoped>
@import '../styles/variables.css';

.pie-chart-page {
  min-height: 100vh;
  background: var(--color-white);
  font-family: var(--font-family);
}

@media (max-width: 768px) {
  .pie-chart-page .page-header {
    padding: var(--space-2) 0 var(--space-3);
    margin-bottom: var(--space-4);
  }
  
  .pie-chart-page .page-title {
    font-size: var(--font-size-5xl);
    line-height: 34px;
  }
}

@media (max-width: 480px) {
  .pie-chart-page .page-header {
    padding: var(--space-1) 0 var(--space-2);
    margin-bottom: var(--space-4);
  }
  
  .pie-chart-page .page-title {
    font-size: var(--font-size-4xl);
    line-height: 30px;
  }
}

.content-wrapper {
  display: flex;
  gap: 90px;
  margin-bottom: 60px;
}

.left-column {
  width: 541px;
}

.sectors-container {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0px;
  gap: 5px;
  width: 541px;
  margin-bottom: 30px;
}

.sector-item {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 18px 20px;
  gap: 25px;
  width: 541px;
  height: 60px;
  background: rgba(219, 223, 233, 0.2);
  border-radius: 10px;
  box-sizing: border-box;
}

.sector-info {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0px;
  gap: 25px;
  width: 253px;
  height: 24px;
  margin: 0 auto;
}

.sector-name {
  width: 100px;
  height: 24px;
  font-weight: 400;
  font-size: 16px;
  line-height: 24px;
  color: #252F4A;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.sector-divider {
  width: 0px;
  height: 16px;
  border: 2px solid #DBDFE9;
  border-radius: 2px;
}

.sector-value {
  width: 33px;
  height: 24px;
  font-weight: 400;
  font-size: 16px;
  line-height: 24px;
  color: #252F4A;
}

.sector-color {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 2px solid #FFFFFF;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.sector-actions {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0px;
  gap: 20px;
  width: 69px;
  height: 24px;
  margin: 0 auto;
}

.sector-edit-btn,
.sector-delete-btn {
  width: 24px;
  height: 24px;
  padding: 0;
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sector-edit-btn svg path,
.sector-delete-btn svg path {
  transition: stroke 0.2s;
}

.sector-edit-btn:hover svg path {
  stroke: var(--color-primary);
}

.sector-delete-btn:hover svg path {
  stroke: var(--color-error);
}

.add-sector-btn {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 18px 36px;
  gap: 10px;
  width: 541px;
  height: 60px;
  background: var(--color-primary);
  border-radius: 10px;
  border: none;
  cursor: pointer;
  font-weight: 400;
  font-size: 16px;
  line-height: 24px;
  color: var(--color-white);
  transition: background var(--transition-fast);
}

.add-sector-btn:hover {
  background: var(--color-primary-hover);
}

.right-column {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.color-picker-section {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0px;
  gap: 10px;
  width: 350px;
  height: 340px;
}

.selected-color-field {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 10px 20px;
  gap: 4px;
  width: 350px;
  height: 60px;
  background: #FFFFFF;
  border: 1px solid #1B84FF;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.selected-color-field:hover {
  background: rgba(27, 132, 255, 0.05);
}

.selected-color-field.active {
  border-color: #1B84FF;
  box-shadow: 0 0 0 3px rgba(27, 132, 255, 0.1);
}

.color-selector {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0px;
  gap: 5px;
  width: 310px;
  height: 24px;
}

.color-selector svg {
  transition: transform 0.3s ease;
}

.color-selector svg.rotated {
  transform: rotate(180deg);
}

.color-name {
  width: 260px;
  height: 24px;
  font-weight: 400;
  font-size: 16px;
  line-height: 24px;
  color: #252F4A;
}

.color-circle {
  width: 24px;
  height: 24px;
  border-radius: 50%;
}

.color-picker {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0px;
  gap: 16px;
  isolation: isolate;
  width: 350px;
  height: 270px;
  background: #FFFFFF;
  border-radius: 8px;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.colorspace {
  width: 350px;
  height: 150px;
  border-radius: 10px;
  position: relative;
  cursor: crosshair;
}

.colorspace-marker {
  position: absolute;
  width: 12px;
  height: 12px;
  border: 2px solid white;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  pointer-events: none;
  box-shadow: 0 0 0 1px rgba(0,0,0,0.1), 0 2px 4px rgba(0,0,0,0.2);
  z-index: 10;
}

.color-controls {
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  padding: 0px;
  gap: 16px;
  width: 350px;
  height: 32px;
}

.color-preview {
  width: 32px;
  height: 32px;
  border-radius: 50%;
}

.sliders {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0px;
  gap: 16px;
  width: 302px;
  height: 32px;
}

.slider-container {
  width: 302px;
  height: 8px;
  position: relative;
}

.hue-slider,
.saturation-slider {
  position: relative;
  width: 100%;
  height: 8px;
  cursor: pointer;
}

.hue-slider:hover .slider-thumb,
.saturation-slider:hover .slider-thumb {
  box-shadow: 0px 4px 8px rgba(31, 41, 55, 0.12), 0px 6px 12px rgba(31, 41, 55, 0.15);
  transform: translateX(-50%) scale(1.1);
}

.slider-track {
  position: absolute;
  width: 100%;
  height: 8px;
  border-radius: 100px;
}

.hue-gradient {
  background: linear-gradient(90deg, 
    #FF0000 0%, 
    #FF8A00 16.48%, 
    #FFE600 27.74%, 
    #14FF00 39.35%, 
    #00A3FF 49.37%, 
    #0500FF 61.18%, 
    #AD00FF 72.26%, 
    #FF00C7 83.53%, 
    #FF0000 100%
  );
}

.saturation-gradient {
  width: 100%;
  height: 8px;
  border-radius: 100px;
}

.slider-thumb {
  position: absolute;
  width: 8px;
  height: 8px;
  background: white;
  border: 2px solid #FFFFFF;
  border-radius: 50%;
  box-shadow: 0px 2px 4px rgba(31, 41, 55, 0.06), 0px 4px 6px rgba(31, 41, 55, 0.1);
  transform: translateX(-50%);
  top: 0;
  pointer-events: none;
  transition: box-shadow 0.2s ease;
}

.hex-field {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0px;
  gap: 8px;
  width: 350px;
  height: 56px;
  position: relative;
}

.field-master {
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 4px 6px;
  gap: 4px;
  width: 322px;
  height: 28px;
  background: #FFFFFF;
  border: 1px solid #DBDFE9;
  border-radius: 5px;
}

.hex-input {
  width: 276px;
  height: 20px;
  font-weight: 400;
  font-size: 14px;
  line-height: 20px;
  display: flex;
  align-items: center;
  color: #99A1B7;
  border: none;
  outline: none;
  padding: 0;
  background: transparent;
  font-family: 'Inter', monospace;
}

.hex-input:focus {
  color: #252F4A;
}

.hex-icon {
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hex-label {
  width: 322px;
  height: 20px;
  font-weight: 400;
  font-size: 14px;
  line-height: 20px;
  display: flex;
  align-items: center;
  text-align: center;
  color: #99A1B7;
  position: absolute;
  bottom: -20px;
  left: 0;
}

.color-preview-small {
  position: absolute;
  width: 16px;
  height: 16px;
  right: 8px;
  top: 8px;
  border: 2px solid #FFFFFF;
  border-radius: 50%;
  box-shadow: 0px 2px 4px rgba(31, 41, 55, 0.06), 0px 4px 6px rgba(31, 41, 55, 0.1);
  z-index: 3;
}

.modal-action-btn {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 18px 36px;
  gap: 10px;
  width: 350px;
  height: 60px;
  background: #1B84FF;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  font-weight: 400;
  font-size: 16px;
  line-height: 24px;
  color: #FFFFFF;
  transition: background 0.2s;
  margin-top: auto;
}

.modal-action-btn:hover:not(:disabled) {
  background: #0B6FDF;
}

.modal-action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.chart-wrapper {
  width: 500px;
  height: 500px;
  margin-bottom: 40px;
  position: relative;
}

.chart-container {
  width: 100%;
  height: 100%;
  position: relative;
}

.empty-chart {
  width: 500px;
  height: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(219, 223, 233, 0.1);
  border-radius: 50%;
  color: #99A1B7;
  font-size: 16px;
  line-height: 24px;
  text-align: center;
  padding: 20px;
}

.legend-container {
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  align-content: center;
  padding: 0px;
  gap: 15px 30px;
  width: 540px;
  margin-top: 0;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0;
  position: relative;
}

.legend-color {
  width: 14px;
  height: 14px;
  border-radius: 50%;
}

.legend-label {
  font-weight: 400;
  font-size: 15px;
  line-height: 24px;
  color: #3C3C3C;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(0deg, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5));
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  position: relative;
  width: 390px;
  background: #FFFFFF;
  border-radius: 15px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 20px;
  box-sizing: border-box;
}

.modal-title {
  width: 350px;
  height: 24px;
  font-weight: 500;
  font-size: 20px;
  line-height: 24px;
  color: #252F4A;
  margin: 0;
}

.input-field {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 10px 20px;
  gap: 4px;
  width: 350px;
  height: 60px;
  background: #FFFFFF;
  border: 1px solid #DBDFE9;
  border-radius: 10px;
}

.input-title {
  width: 310px;
  height: 16px;
  font-weight: 400;
  font-size: 12px;
  line-height: 16px;
  color: #99A1B7;
}

.input-text {
  width: 310px;
  height: 24px;
  font-weight: 400;
  font-size: 16px;
  line-height: 24px;
  color: #252F4A;
  border: none;
  outline: none;
  padding: 0;
  background: transparent;
}

.input-text::placeholder {
  color: #99A1B7;
}

.warning-modal,
.confirm-modal {
  width: 350px;
  height: auto;
  min-height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 30px;
}

.warning-icon,
.confirm-icon {
  margin-bottom: 15px;
}

.warning-title,
.confirm-title {
  font-weight: 600;
  font-size: 20px;
  line-height: 24px;
  color: #252F4A;
  margin: 0 0 10px 0;
}

.warning-message,
.confirm-message {
  font-weight: 400;
  font-size: 16px;
  line-height: 24px;
  color: #6B7280;
  margin: 0 0 25px 0;
}

.warning-actions,
.confirm-actions {
  width: 100%;
  display: flex;
  justify-content: center;
}

.confirm-actions {
  gap: 15px;
}

.warning-btn {
  width: 200px;
  margin-top: 0;
}

.delete-btn {
  background: #FF6384;
}

.delete-btn:hover:not(:disabled) {
  background: #E55373;
}

.cancel-btn {
  background: #E5E7EB;
  color: #252F4A;
}

.cancel-btn:hover:not(:disabled) {
  background: #D1D5DB;
}

@media (max-width: 1200px) {
  .content-wrapper {
    flex-direction: column;
    gap: 40px;
  }

  .left-column,
  .sector-item,
  .add-sector-btn {
    width: 100%;
    max-width: 541px;
  }

  .right-column {
    width: 100%;
  }

  .chart-wrapper,
  .empty-chart {
    width: 400px;
    height: 400px;
    margin: 0 auto;
  }

  .legend-container {
    width: 100%;
    max-width: 540px;
    margin: 30px auto 0;
  }
}

@media (max-width: 768px) {
  .container {
    padding: 0 var(--container-padding-tablet);
  }

  .sector-info {
    gap: 15px;
    width: 200px;
  }

  .sector-name {
    min-width: 80px;
    font-size: 14px;
  }

  .sector-value {
    min-width: 35px;
    font-size: 14px;
  }

  .sector-actions {
    gap: 15px;
  }

  .chart-wrapper,
  .empty-chart {
    width: 300px;
    height: 300px;
  }

  .legend-container {
    gap: 10px 20px;
  }
  
  .modal {
    width: 350px;
    height: auto;
    min-height: 600px;
  }
}

@media (max-width: 480px) {
  .sector-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
    height: auto;
  }

  .sector-info {
    width: 100%;
    justify-content: space-between;
  }

  .sector-actions {
    width: 100%;
    justify-content: flex-end;
  }

  .chart-wrapper,
  .empty-chart {
    width: 250px;
    height: 250px;
  }
  
  .modal {
    width: 320px;
  }
  
  .warning-modal,
  .confirm-modal {
    width: 300px;
    padding: 20px;
  }
  
  .confirm-actions {
    flex-direction: column;
  }
}

@media (max-width: 1200px) {
  .content-wrapper {
    flex-direction: column-reverse; 
    gap: 30px;
  }
  
  .left-column {
    width: 100%;
    max-width: 541px;
    margin: 0 auto;
  }
  
  .sectors-container,
  .sector-item,
  .add-sector-btn {
    width: 100%;
    max-width: 541px;
  }
  
  .right-column {
    width: 100%;
    margin-bottom: 10px;
  }
  
  .chart-wrapper {
    width: 100%;
    max-width: 450px;
    height: auto;
    aspect-ratio: 1 / 1;
    margin: 0 auto 20px;
  }
  
  .legend-container {
    width: 100%;
    max-width: 100%;
    justify-content: center;
    margin-top: 0;
  }
}

@media (max-width: 768px) {
  .container {
    padding: 0 20px;
  }
  
  .chart-wrapper {
    max-width: 400px;
  }
  
  .sector-item {
    padding: 15px 16px;
    height: auto;
    min-height: 60px;
  }
  
  .sector-info {
    gap: 12px;
    width: auto;
    flex-wrap: wrap;
  }
  
  .sector-name {
    width: auto;
    min-width: 80px;
    font-size: 15px;
  }
  
  .sector-value {
    width: auto;
    min-width: 35px;
    font-size: 15px;
  }
}

@media (max-width: 480px) {
  .page-title {
    font-size: 24px;
    line-height: 30px;
  }
  
  .chart-wrapper {
    max-width: 300px;
  }
  
  .sector-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 16px;
  }
  
  .sector-info {
    width: 100%;
    justify-content: space-between;
    gap: 8px;
  }
  
  .sector-name {
    font-size: 14px;
    max-width: 120px;
  }
  
  .sector-value {
    font-size: 14px;
  }
  
  .sector-actions {
    width: 100%;
    justify-content: flex-end;
    gap: 16px;
  }
  
  .add-sector-btn {
    padding: 14px 20px;
    font-size: 15px;
    height: 50px;
  }
  
  .legend-container {
    gap: 12px 20px;
  }
  
  .legend-item {
    gap: 6px;
  }
  
  .legend-label {
    font-size: 14px;
  }
}

@media (max-width: 360px) {
  .chart-wrapper {
    max-width: 250px;
  }
  
  .sector-info {
    gap: 5px;
  }
  
  .sector-name {
    min-width: 70px;
    font-size: 13px;
  }
  
  .sector-value {
    min-width: 30px;
    font-size: 13px;
  }
  
  .sector-divider {
    height: 14px;
  }
}
</style>