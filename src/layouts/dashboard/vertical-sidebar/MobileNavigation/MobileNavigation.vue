<script setup>
import { computed } from 'vue';

const props = defineProps({
  menuItems: Array
});

// Obtener el rol del usuario del localStorage
const userRole = parseInt(localStorage.getItem('rolId') || '0', 10);

// RUTs permitidos para acceder a Encuestas
const allowedRutsForSurveys = ['27141399-8', '11111111-1', '10033721-5'];

// RUTs permitidos para acceder a Mantenciones
const allowedRutsForMaintenance = ['27141399-8', '22222222-2', '10033721-5'];

// Función para verificar si el usuario puede ver Encuestas
const canAccessSurveys = () => {
  const userRut = localStorage.getItem('userRut');
  if (!userRut) return false;
  return allowedRutsForSurveys.includes(userRut);
};

// Función para verificar si el usuario puede ver Mantenciones
const canAccessMaintenance = () => {
  const userRut = localStorage.getItem('userRut');
  if (!userRut) return false;
  // Normalizar el RUT (eliminar espacios para comparación)
  const normalizedRut = userRut.trim();
  return allowedRutsForMaintenance.includes(normalizedRut);
};

// Función para verificar si un item debe mostrarse según el rol y RUT
const shouldShowItem = (item) => {
  // Si el usuario es rol 8, solo mostrar Inicio y Mantenciones
  if (userRole === 8) {
    if (item.title === 'Inicio') return true;
    if (item.title === 'Mantenciones' || item.to === '/maintenance/preventive') {
      return item.rol && item.rol.includes(8);
    }
    return false;
  }
  
  // Si el usuario es rol 7, solo mostrar Inicio y Encuestas
  if (userRole === 7) {
    if (item.title === 'Inicio') return true;
    if (item.title === 'Encuestas') {
      if (!item.rol || !item.rol.includes(userRole)) return false;
      return canAccessSurveys();
    }
    return false;
  }
  
  // Si es el menú de Encuestas, verificar RUT además del rol
  if (item.title === 'Encuestas') {
    // Primero verificar el rol
    if (!item.rol || !item.rol.includes(userRole)) return false;
    // Luego verificar el RUT
    return canAccessSurveys();
  }
  
  // Si es el menú de Mantenciones, verificar RUT además del rol
  if (item.title === 'Mantenciones' || item.to === '/maintenance/preventive') {
    // Primero verificar el rol
    if (!item.rol || !item.rol.includes(userRole)) return false;
    // Para rol 1 y 8, permitir acceso (rol 8 ya se maneja arriba, pero por si acaso)
    if (userRole === 1 || userRole === 8) {
      // Para rol 1, verificar RUT; para rol 8, acceso directo
      if (userRole === 8) return true;
      return canAccessMaintenance();
    }
    // Para otros roles, verificar RUT
    return canAccessMaintenance();
  }
  
  // Para otros items, solo verificar el rol
  // Si no tiene roles definidos, mostrarlo
  if (!item.rol) return true;
  // Si el rol del usuario está en la lista de roles permitidos
  return item.rol.includes(userRole);
};

// Función recursiva para filtrar items y sus hijos por rol
const filterItemsByRole = (items) => {
  if (!items) return [];
  
  return items.filter(item => {
    // Verificar si el item actual debe mostrarse
    if (!shouldShowItem(item)) return false;
    
    // Si tiene hijos, filtrarlos también
    if (item.children) {
      item.children = filterItemsByRole(item.children);
      // Solo mostrar el item padre si tiene al menos un hijo visible
      return item.children.length > 0;
    }
    
    return true;
  });
};

// Categorías filtradas por rol (elementos con hijos)
const filteredCategories = computed(() => {
  const categories = props.menuItems?.filter(item => 
    item.children && 
    !item.header && 
    !item.divider
  ) || [];
  
  return filterItemsByRole(categories);
});

// Elementos directos filtrados por rol (sin hijos, pero con 'to')
const filteredDirectItems = computed(() => {
  const directItems = props.menuItems?.filter(item => 
    !item.children && 
    !item.header && 
    !item.divider &&
    item.to &&
    item.to !== '#'
  ) || [];
  
  return filterItemsByRole(directItems);
});
</script>

<template>
  <!-- Menú móvil con categorías sin acordeón -->
  <div>
    <!-- Elementos directos (sin hijos) -->
    <template v-if="filteredDirectItems.length > 0">
      <v-list-subheader class="text-subtitle-2 font-weight-bold text-primary px-4 mt-4 mb-2">
        <v-icon size="16" class="me-2 text-primary">mdi-menu</v-icon>
        Menú Principal
      </v-list-subheader>
      <template v-for="(item, i) in filteredDirectItems" :key="i">
        <v-list-item 
          :to="item.to"
          :title="item.title"
          class="ml-4 mb-1"
          rounded
          color="primary"
        >
          <template v-slot:prepend>
            <span class="text-primary me-3" style="font-size: 12px; font-weight: bold;">•</span>
          </template>
        </v-list-item>
      </template>
    </template>

    <!-- Categorías con hijos -->
    <template v-for="(category, i) in filteredCategories" :key="i">
      <!-- Título de categoría -->
      <v-list-subheader class="text-subtitle-2 font-weight-bold text-primary px-4 mt-4 mb-2">
        <v-icon size="16" class="me-2 text-primary">mdi-folder-outline</v-icon>
        {{ category.title }}
      </v-list-subheader>
      
      <!-- Items de la categoría (ya filtrados por rol) -->
      <template v-for="(subitem, j) in category.children" :key="j">
        <template v-if="subitem.children">
          <!-- Si tiene sub-hijos, mostrar solo los que tengan rol permitido -->
          <template v-for="(subSubItem, k) in subitem.children" :key="k">
            <v-list-item 
              v-if="shouldShowItem(subSubItem)"
              :to="subSubItem.to"
              :title="subSubItem.title"
              class="ml-4 mb-1"
              rounded
              color="primary"
            >
              <template v-slot:prepend>
                <span class="text-primary me-3" style="font-size: 12px; font-weight: bold;">•</span>
              </template>
            </v-list-item>
          </template>
        </template>
        <template v-else>
          <!-- Item directo con verificación de rol -->
          <v-list-item 
            v-if="shouldShowItem(subitem)"
            :to="subitem.to"
            :title="subitem.title"
            class="ml-4 mb-1"
            rounded
            color="primary"
          >
            <template v-slot:prepend>
              <span class="text-primary me-3" style="font-size: 12px; font-weight: bold;">•</span>
            </template>
          </v-list-item>
        </template>
      </template>
    </template>
  </div>
</template>
