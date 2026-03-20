import { computed } from 'vue';
import { useDisplay } from 'vuetify';

/**
 * Composable para paginación responsive
 * Calcula automáticamente el número de páginas visibles según el tamaño de pantalla
 */
export function useResponsivePagination() {
  const { xs, sm, md } = useDisplay();

  // Calcular total-visible según el tamaño de pantalla
  const totalVisible = computed(() => {
    if (xs.value) return 3;      // Móvil muy pequeño: 3 páginas
    if (sm.value) return 5;      // Móvil: 5 páginas  
    if (md.value) return 7;      // Tablet: 7 páginas
    return 10;                   // Desktop: 10 páginas
  });

  // Density responsive
  const density = computed(() => {
    if (xs.value || sm.value) return 'compact';
    return 'default';
  });

  return {
    totalVisible,
    density
  };
}

/**
 * Parámetros recomendados para v-pagination responsive
 * Usar directamente en el template: v-bind="responsivePaginationProps"
 */
export function getResponsivePaginationProps() {
  const { totalVisible, density } = useResponsivePagination();
  
  return computed(() => ({
    totalVisible: totalVisible.value,
    density: density.value
  }));
}
