<template>
  <v-pagination
    v-if="length > 0"
    :model-value="page"
    :length="length"
    :total-visible="responsiveTotalVisible"
    :density="responsiveDensity"
    @update:model-value="$emit('update:page', $event)"
  />
</template>

<script setup>
import { computed } from 'vue';
import { useDisplay } from 'vuetify';

// Props
defineProps({
  page: {
    type: Number,
    default: 1
  },
  length: {
    type: Number,
    required: true
  },
  totalItems: {
    type: Number,
    default: 0
  }
});

// Emits
defineEmits(['update:page']);

// Responsive behavior
const { xs, sm, md } = useDisplay();

// Calcular total-visible según el tamaño de pantalla
const responsiveTotalVisible = computed(() => {
  if (xs.value) return 3;      // Móvil muy pequeño: 3 páginas
  if (sm.value) return 5;      // Móvil: 5 páginas  
  if (md.value) return 7;      // Tablet: 7 páginas
  return 10;                   // Desktop: 10 páginas
});

// Density responsive
const responsiveDensity = computed(() => {
  if (xs.value || sm.value) return 'compact';
  return 'default';
});
</script>
