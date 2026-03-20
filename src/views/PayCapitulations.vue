<script setup lang="ts">
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

interface Capitulation {
  nombre: string;
  total: number | string;
}

const isLoading = ref(false);
const alertMessage = ref('');
const capitulations = ref<Capitulation[]>([]);

// Puedes obtener el rut del usuario autenticado o pedirlo como filtro
const rut = ref('');

const getCapitulations = async () => {
  if (!rut.value) {
    alertMessage.value = 'Debes ingresar un RUT.';
    return;
  }
  isLoading.value = true;
  alertMessage.value = '';
  try {
    const response = await axios.get(
      `http://127.0.0.1:8000/api/capitulations/total_accepted_capitulations/${rut.value}`,
      {
        headers: { accept: 'application/json' },
      }
    );
    capitulations.value = response.data.message;
  } catch (error: unknown) {
    console.error('Error al obtener los totales de rendiciones:', error);
    alertMessage.value = 'Error al obtener los totales de rendiciones.';
  } finally {
    isLoading.value = false;
  }
};

const formatNumber = (value: number | string): string => {
  if (!value || value === 0 || value === '0') return '0';
  // Convertir a número si es string
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '0';
  // Usar toLocaleString con configuración alemana que usa puntos como separadores de miles
  return num.toLocaleString('de-DE');
};

const goToDetails = () => {
  router.push(`/pay-capitulation-details/${rut.value}`);
};
</script>

<template>
  <v-row>
    <v-col cols="12" md="8" class="mx-auto">
      <h2 class="text-h5 mb-4">Pago de Rendiciones</h2>
      <v-alert v-if="alertMessage" type="error">{{ alertMessage }}</v-alert>
      <v-text-field
        v-model="rut"
        label="RUT"
        variant="outlined"
        class="mb-4"
        @keyup.enter="getCapitulations"
      />
      <v-btn color="primary" :loading="isLoading" @click="getCapitulations" class="mb-6">
        Consultar Totales
      </v-btn>
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/public/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="!isLoading && capitulations.length">
        <v-card-title>Totales de Rendiciones Aceptadas</v-card-title>
        <v-divider></v-divider>
        <v-list>
          <v-list-item v-for="item in capitulations" :key="item.nombre">
            <v-list-item-content>
              <v-list-item-title>{{ item.nombre }}</v-list-item-title>
              
            </v-list-item-content>
          </v-list-item>
        </v-list>
        <v-divider></v-divider>
        <v-card-actions class="justify-center">
          <v-btn color="success" variant="flat" rounded="md" @click="goToDetails">
            Ver Detalles para Pago
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  margin-top: 100px;
}
</style>
