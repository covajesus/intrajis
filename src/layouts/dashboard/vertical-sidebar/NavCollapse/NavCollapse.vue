<script setup>
import { ref, onMounted, computed } from 'vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';
import NavItem from '../NavItem/NavItem.vue';

const props = defineProps({ item: Object, level: Number });

// Estado para controlar si el grupo está expandido (por defecto cerrado)
const isExpanded = ref(false);

// Obtener el rol del usuario
const userRole = parseInt(localStorage.getItem('rolId') || '0', 10);

// Filtrar los children según el rol del usuario
const filteredChildren = computed(() => {
  if (!props.item.children) return [];
  
  return props.item.children.filter((child) => {
    // Si no tiene roles definidos, lo mostramos
    if (!child.rol) return true;
    // Si el rol del usuario está en el array de roles, lo mostramos
    return child.rol.includes(userRole);
  });
});

// Asegurarnos de que siempre inicie cerrado
onMounted(() => {
  isExpanded.value = false;
});
</script>

<template>
  <!-- ---------------------------------------------- -->
  <!---Item Childern -->
  <!-- ---------------------------------------------- -->
  <v-list-group no-action v-model="isExpanded" :value="undefined" :eager="false">
    <!-- ---------------------------------------------- -->
    <!---Dropdown  -->
    <!-- ---------------------------------------------- -->
    <template v-slot:activator="{ props }">
      <v-list-item v-bind="props" :value="undefined" rounded color="primary">
        <!---Icon  -->
        <template v-slot:prepend>
          <SvgSprite :name="item.icon || ''" :level="level" />
        </template>
        <!---Title  -->
        <v-list-item-title class="me-auto">{{ item.title }}</v-list-item-title>
        <!---If Caption-->
        <v-list-item-subtitle v-if="item.subCaption" class="text-caption mt-0 hide-menu">
          {{ item.subCaption }}
        </v-list-item-subtitle>
      </v-list-item>
    </template>
    <!-- ---------------------------------------------- -->
    <!---Sub Item-->
    <!-- ---------------------------------------------- -->
    <template v-for="(subitem, i) in filteredChildren" :key="i">
      <NavCollapse :item="subitem" v-if="subitem.children" :level="props.level + 1" />
      <NavItem :item="subitem" :level="props.level + 1" v-else></NavItem>
    </template>
  </v-list-group>

  <!-- ---------------------------------------------- -->
  <!---End Item Sub Header -->
  <!-- ---------------------------------------------- -->
</template>
