<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter();

// Configuración responsive
const { totalVisible, density } = useResponsivePagination();

const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);

interface Accountability {
  id: number;
  branch_office: string;
  amount: number;
  status: string;
  date: string;
}

const accountabilities = ref<Accountability[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');

const getAccountabilities = async () => {
  isLoading.value = true;
  try {
    const dataToSend = { page: currentPage.value };
    const response = await axios.post(
      'http://127.0.0.1:8000/api/accountabilities/',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    const data = response.data.message;
    accountabilities.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    console.error('Error al obtener las rendiciones:', error);
  } finally {
    isLoading.value = false;
  }
};

const searchForm = async () => {
  isSearching.value = true;
  isLoading.value = true;
  searchActive.value = true;
  try {
    const payload = {
      page: currentPage.value,
      // Agregar filtros aquí
    };
    const response = await axios.post('http://127.0.0.1:8000/api/accountabilities/', payload, {
      headers: {
        accept: 'application/json',
      },
    });
    const data = response.data.message;
    accountabilities.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    console.error('Error al buscar las rendiciones:', error);
  } finally {
    isSearching.value = false;
    isLoading.value = false;
  }
};

const refreshForm = async () => {
  isRefreshing.value = true;
  isLoading.value = true;
  // Limpiar campos del formulario de búsqueda
  searchActive.value = false;
  currentPage.value = 1;
  await getAccountabilities();
  isRefreshing.value = false;
  isLoading.value = false;
};

onMounted(() => {
  getAccountabilities();
});

watch(currentPage, async () => {
  isLoading.value = true;
  if (searchActive.value) {
    await searchForm();
  } else {
    await getAccountabilities();
  }
  isLoading.value = false;
});
</script>

<template>
  <v-row>
    <v-alert v-if="alertMessage" type="success">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <template v-else>
        <v-card variant="flat" rounded="lg">
          <v-card variant="outlined" rounded="lg">
            <div class="pa-5">
              <h5 class="text-subtitle-1 mb-0">Buscador</h5>
            </div>
            <v-divider></v-divider>
            <v-card-text>
              <v-row>
                <!-- Agregar campos de búsqueda aquí -->
                <v-col cols="12" class="text-end">
                  <v-btn
                    color="success"
                    rounded="md"
                    variant="flat"
                    class="me-4"
                    @click="searchForm"
                    :loading="isSearching"
                    :disabled="isSearching || isRefreshing"
                  ><SvgSprite name="custom-search" style="width: 16px; height: 16px; margin-right: 8px;" />Buscar </v-btn>
                  <v-btn
                    color="warning"
                    rounded="md"
                    variant="flat"
                    class="me-4"
                    @click="refreshForm"
                    :loading="isRefreshing"
                    :disabled="isSearching || isRefreshing"
                  ><SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />Refrescar </v-btn>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-card>
        <v-card variant="outlined" elevation="1" class="bg-surface mt-8">
          <v-toolbar
            flat
            class="px-2 position-sticky stickyHeader bg-containerBg"
            rounded="md"
            color="inherit"
            density="comfortable"
            style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
          >
            <v-toolbar-title class="text-h5">Datos</v-toolbar-title>
          </v-toolbar>
          <v-divider></v-divider>
          <!-- Botón Pago de Rendiciones -->
          <div class="pa-4 text-end">
            <v-btn color="primary" variant="flat" rounded="md" @click="router.push('/pay-capitulations')">
              Pago de Rendiciones
            </v-btn>
          </div>
          <v-table class="bordered-table rounded-0" hover>
            <thead class="bg-containerBg">
              <tr>
                <th class="text-start text-uppercase text-caption font-weight-bold">ID</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Monto</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Estatus</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="accountability in accountabilities" :key="accountability.id">
                <td>{{ accountability.id }}</td>
                <td>{{ accountability.branch_office }}</td>
                <td>{{ accountability.amount }}</td>
                <td>{{ accountability.status }}</td>
                <td>{{ accountability.date }}</td>
              </tr>
            </tbody>
          </v-table>
          <v-pagination
            v-if="totalItems > 0"
            v-model="currentPage"
            :length="Math.ceil(totalItems / itemsPerPage)"
            :total-visible="totalVisible"
            :density="density"
          />
        </v-card>
      </template>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>


