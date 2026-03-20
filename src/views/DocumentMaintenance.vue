<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router
const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);

// Definir la interfaz Contract
interface Honorary {
  id: number;
  branch_office: string;
  maintenance_date: string;
}

const formData = ref({
    branch_office_id: null as number | null
});

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Mantenciones' });
const breadcrumbs = ref([
  {
    title: 'Formularios',
    disabled: false,
    href: '#'
  },
  {
    title: 'Mantenciones',
    disabled: true,
    href: '#'
  }
]);

// table data
const maintenances = ref<Honorary[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const branch_offices = ref([]);
const years = ref<number[]>([]); // Almacenar los años en un array

const generateYears = () => {
  for (let year = 2010; year <= 2040; year++) {
    years.value.push(year);
  }
};

const getMaintenances = async () => {
  isLoading.value = true;

  try {
    const dataToSend = { page: currentPage.value };
    const token = localStorage.getItem('accessToken');

    const response = await axios.post('http://127.0.0.1:8000/api/maintenances/', dataToSend, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const data = response.data.message;
    console.log(data);
    maintenances.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de mantenimientos:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const deleteMaintenance = async (id: number) => {
  const confirmation = confirm('¿Desea borrar el registro?');
  const token = localStorage.getItem('accessToken');
  if (!confirmation) return; // Salir si el usuario cancela

  try {
    const response = await axios.delete('http://127.0.0.1:8000/api/maintenances/delete/' + id, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const data = response.data.message;

    maintenances.value = [];
    alertMessage.value = 'Borrado registro con éxito';
    await getMaintenances();
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de mantenimientos:', error);
    }
  }
};

const getBranchOffices = async () => {
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    branch_offices.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener las sucursales:', error);

    // Verificar si el error es un 401
    if (error.response?.status === 401) {
      // Eliminar el token almacenado y redirigir a inicio de sesión
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const searchForm = async () => {
  isSearching.value = true;
  isLoading.value = true;
  searchActive.value = true;
  try {
    const payload = {
      page: currentPage.value,
      branch_office_id: formData.value.branch_office_id || null,
    };

    const response = await axios.post('http://127.0.0.1:8000/api/maintenances/', payload, {
      headers: {
        accept: 'application/json',
      },
    });

    const data = response.data.message;
    maintenances.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    console.error('Error al buscar la mantención:', error);
  } finally {
    isSearching.value = false;
    isLoading.value = false;
  }
};

onMounted(() => {
  const createMaintenanceStatus = localStorage.getItem('create_maintenance_status');
  if (createMaintenanceStatus === '1') {
    alertMessage.value = 'Agregado con éxito';
    localStorage.removeItem('create_maintenance_status');
  }

  getMaintenances();
  getBranchOffices();
  generateYears();
});

const refreshForm = async () => { 
  isRefreshing.value = true;
  isLoading.value = true;
  formData.value = {
    branch_office_id: null
  };
  searchActive.value = false;
  currentPage.value = 1;
  await getMaintenances();
  isRefreshing.value = false;
  isLoading.value = false;
};

const reviewMaintenance = (id: number) => {
  router.push(`/maintenance/review/${id}`);
};

const createMaintenance = () => {
  router.push(`/maintenance/create`);
};

watch(currentPage, async () => {
  isLoading.value = true;
  if (
    searchActive.value
    // ...condición para saber si hay filtros activos...
  ) {
    await searchForm();
  } else {
    await getMaintenances();
  }
  isLoading.value = false;
});
</script>

<template>
  <!-- ---------------------------------------------------- -->
  <!-- Table Patents -->
  <!-- ---------------------------------------------------- -->
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>

  <v-row>
    <v-alert v-if="alertMessage" type="success">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <template v-else>
        <v-card v-if="isLoading == false" variant="flat" rounded="lg">
          <v-card variant="outlined" rounded="lg">
            <div class="pa-5">
              <h5 class="text-subtitle-1 mb-0">Buscador</h5>
            </div>

            <v-divider></v-divider>
            <v-card-text>
              <v-row>
                <v-col cols="12" lg="4">
                  <v-label class="mb-2">Sucursal</v-label>
                  <v-select
                    color="primary"
                    label="Selecciona una Sucursal"
                    density="comfortable"
                    variant="outlined"
                    hide-details
                    v-model="formData.branch_office_id"
                    :items="branch_offices"
                    item-title="branch_office"
                    item-value="id"
                  >
                  </v-select>
                </v-col>
                <v-col cols="12" class="text-end">
                  <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="searchForm">
                    <SvgSprite name="custom-search" style="width: 16px; height: 16px; margin-right: 8px;" />
                    Buscar
                  </v-btn>
                  
                  <v-btn color="warning" rounded="md" variant="flat" class="me-4" @click="refreshForm"><SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />Refrescar </v-btn>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-card>
        <v-card v-if="isLoading == false" variant="outlined" elevation="1" class="bg-surface mt-8">
          <v-toolbar
            flat
            class="px-2 position-sticky stickyHeader bg-containerBg"
            rounded="md"
            color="inherit"
            density="comfortable"
            style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
          >
            <v-toolbar-title class="text-h5">Datos</v-toolbar-title>
            <template v-slot:append>
              <v-btn @click="createMaintenance" variant="flat" color="primary" size="small" rounded="md">
                <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
                Agregar
              </v-btn>
            </template>
          </v-toolbar>
          <v-divider></v-divider>

          <v-table class="bordered-table rounded-0" hover>
            <thead class="bg-containerBg">
              <tr>
                <th class="text-start text-uppercase text-caption font-weight-bold">Id</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Fecha de Mantención</th>
                <th class="text-start text-uppercase text-caption font-weight-bold"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="maintenance in maintenances" :key="maintenance.id">
                <td>{{ maintenance.id }}</td>
                <td>{{ maintenance.branch_office }}</td>
                <td>{{ maintenance.maintenance_date }}</td>
                <td>
                  <v-btn color="warning" aria-label="button" variant="flat" icon rounded="md" class="mx-2" @click="reviewMaintenance(maintenance.id)">
                    <SvgSprite name="custom-search" style="width: 20px; height: 20px" />
                  </v-btn>
                  <v-btn color="error" aria-label="button" variant="flat" icon rounded="md" class="mx-2" @click="deleteMaintenance(maintenance.id)">
                    <SvgSprite name="custom-trash-fill" style="width: 20px; height: 20px" />
                  </v-btn>
                </td>
              </tr>
            </tbody>
          </v-table>

          <!-- Paginación -->
          <v-pagination
            v-if="totalItems > 0"
            v-model="currentPage"
            :length="Math.ceil(totalItems / itemsPerPage)"
            :total-visible="7"
          />
        </v-card>
      </template>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  margin-top: 100px;
}
</style>


