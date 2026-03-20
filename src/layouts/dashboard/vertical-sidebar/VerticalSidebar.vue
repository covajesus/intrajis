<script setup lang="ts">
import { shallowRef, computed } from 'vue';
import { useDisplay } from 'vuetify';
import { useCustomizerStore } from '../../../stores/customizer';
import sidebarItems from './sidebarItem';

import NavGroup from './NavGroup/NavGroup.vue';
import NavItem from './NavItem/NavItem.vue';
import NavCollapse from './NavCollapse/NavCollapse.vue';
import MobileNavigation from './MobileNavigation/MobileNavigation.vue';
import Logo from '../logo/LogoMain.vue';

// Usamos el store del customizer
const customizer = useCustomizerStore();
const sidebarMenu = shallowRef(sidebarItems);

// Detectar si es móvil
const { mobile } = useDisplay();

// Obtenemos el rol del usuario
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
  // Normalizar el RUT (eliminar espacios y convertir a minúsculas para comparación)
  const normalizedRut = userRut.trim();
  return allowedRutsForMaintenance.includes(normalizedRut);
};

// Computed property para filtrar el menú según el rol y RUT
const filteredMenu = computed(() => {
  // Si el usuario es rol 8, solo mostrar Inicio y Mantenciones
  if (userRole === 8) {
    return sidebarMenu.value.filter((item) => {
      // Permitir Inicio
      if (item.title === 'Inicio') return true;
      // Permitir Mantenciones (sin verificar RUT para rol 8)
      if (item.title === 'Mantenciones' || item.to === '/maintenance/preventive') {
        return item.rol && item.rol.includes(8);
      }
      return false;
    });
  }
  
  // Si el usuario es rol 7, solo mostrar Inicio y Encuestas
  if (userRole === 7) {
    return sidebarMenu.value.filter((item) => {
      // Permitir Inicio
      if (item.title === 'Inicio') return true;
      // Permitir Encuestas (con verificación de RUT)
      if (item.title === 'Encuestas') {
        if (!item.rol || !item.rol.includes(userRole)) return false;
        return canAccessSurveys();
      }
      return false;
    });
  }
  
  // Para otros roles, aplicar la lógica normal
  return sidebarMenu.value.filter((item) => {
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
      // Para rol 8, acceso directo (ya se maneja arriba en el bloque especial)
      if (userRole === 8) return true;
      // Para rol 1 y otros roles, verificar RUT
      return canAccessMaintenance();
    }
    
    // Para otros items, solo verificar el rol
    // Si no tiene roles, lo mostramos
    if (!item.rol) return true;
    // Si el rol del usuario está en el array de roles, lo mostramos
    return item.rol.includes(userRole);
  });
});
</script>

<template>
  <v-navigation-drawer
    left
    v-model="customizer.sidebarDrawer"
    elevation="0"
    rail-width="90"
    mobile-breakpoint="lg"
    width="279"
    app
    class="leftSidebar"
    :rail="customizer.miniSidebar"
    expand-on-hover
  >
    <!---Logo part -->

    <div class="pa-5">
      <Logo />
    </div>
    <!-- ---------------------------------------------- -->
    <!---Navigation -->
    <!-- ---------------------------------------------- -->
    <perfect-scrollbar class="scrollnavbar">
      <v-list aria-busy="true" class="px-2" aria-label="menu list" :opened="[]">
        <!---Menu Loop -->
        <!-- En móvil: mostrar solo items navegables ordenados alfabéticamente -->
        <template v-if="mobile">
          <MobileNavigation :menu-items="filteredMenu" />
        </template>
        
        <!-- En escritorio: menú normal con acordeones -->
        <template v-else>
          <template v-for="(item, i) in filteredMenu" :key="i">
            <!---Item Sub Header -->
            <NavGroup :item="item" v-if="item.header" :key="item.title" />
            <!---Item Divider -->
            <v-divider class="my-3" v-else-if="item.divider" />
            <!---If Has Child -->
            <NavCollapse 
              v-if="item.children" 
              class="leftPadding" 
              :item="item" 
              :level="0" 
            />
            <!---Single Item-->
            <NavItem :item="item" v-else />
            <!---End Single Item-->
          </template>
        </template>
      </v-list>
    </perfect-scrollbar>
  </v-navigation-drawer>
</template>
