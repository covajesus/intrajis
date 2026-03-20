<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps<{
  modelValue?: string;
  label?: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const canvasRef = ref<HTMLCanvasElement | null>(null);
const isDrawing = ref(false);
const signature = ref<string>(props.modelValue || '');

let ctx: CanvasRenderingContext2D | null = null;

onMounted(() => {
  if (canvasRef.value) {
    ctx = canvasRef.value.getContext('2d');
    if (ctx) {
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
    
    // Cargar firma existente si hay
    if (props.modelValue) {
      loadSignature(props.modelValue);
    }
  }
});

watch(() => props.modelValue, (newValue) => {
  if (newValue && newValue !== signature.value) {
    loadSignature(newValue);
  }
});

const loadSignature = (dataUrl: string) => {
  if (canvasRef.value && ctx) {
    const img = new Image();
    img.onload = () => {
      ctx?.clearRect(0, 0, canvasRef.value!.width, canvasRef.value!.height);
      ctx?.drawImage(img, 0, 0);
      signature.value = dataUrl;
    };
    img.src = dataUrl;
  }
};

const startDrawing = (e: MouseEvent | TouchEvent) => {
  isDrawing.value = true;
  const point = getPoint(e);
  if (ctx && point) {
    ctx.beginPath();
    ctx.moveTo(point.x, point.y);
  }
};

const draw = (e: MouseEvent | TouchEvent) => {
  if (!isDrawing.value || !ctx) return;
  
  e.preventDefault();
  const point = getPoint(e);
  if (point) {
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
  }
};

const stopDrawing = () => {
  if (isDrawing.value) {
    isDrawing.value = false;
    saveSignature();
  }
};

const getPoint = (e: MouseEvent | TouchEvent): { x: number; y: number } | null => {
  if (!canvasRef.value) return null;
  
  const rect = canvasRef.value.getBoundingClientRect();
  
  if (e instanceof MouseEvent) {
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  } else if (e.touches && e.touches.length > 0) {
    return {
      x: e.touches[0].clientX - rect.left,
      y: e.touches[0].clientY - rect.top
    };
  }
  
  return null;
};

const saveSignature = () => {
  if (canvasRef.value) {
    const dataUrl = canvasRef.value.toDataURL('image/png');
    signature.value = dataUrl;
    emit('update:modelValue', dataUrl);
  }
};

const clearSignature = () => {
  if (canvasRef.value && ctx) {
    ctx.clearRect(0, 0, canvasRef.value.width, canvasRef.value.height);
    signature.value = '';
    emit('update:modelValue', '');
  }
};

// Prevenir scroll en móvil mientras se dibuja
const preventScroll = (e: TouchEvent) => {
  if (isDrawing.value) {
    e.preventDefault();
  }
};

onMounted(() => {
  document.addEventListener('touchmove', preventScroll, { passive: false });
});

onUnmounted(() => {
  document.removeEventListener('touchmove', preventScroll);
});
</script>

<template>
  <div class="signature-pad">
    <v-label v-if="label" class="mb-2">{{ label }}</v-label>
    <v-card variant="outlined" class="signature-container">
      <canvas
        ref="canvasRef"
        width="500"
        height="200"
        class="signature-canvas"
        @mousedown="startDrawing"
        @mousemove="draw"
        @mouseup="stopDrawing"
        @mouseleave="stopDrawing"
        @touchstart="startDrawing"
        @touchmove="draw"
        @touchend="stopDrawing"
      ></canvas>
      <v-card-actions class="pa-2">
        <v-btn
          size="small"
          color="error"
          variant="text"
          @click="clearSignature"
        >
          Limpiar
        </v-btn>
      </v-card-actions>
    </v-card>
  </div>
</template>

<style scoped>
.signature-pad {
  width: 100%;
}

.signature-container {
  border: 2px dashed rgba(var(--v-border-color), var(--v-border-opacity));
  border-radius: 8px;
  overflow: hidden;
}

.signature-canvas {
  width: 100%;
  height: 200px;
  cursor: crosshair;
  touch-action: none;
  background-color: #ffffff;
  display: block;
}

@media (max-width: 600px) {
  .signature-canvas {
    height: 150px;
  }
}
</style>
