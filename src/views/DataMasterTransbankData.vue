<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useResponsivePagination } from '@/utils/responsivePagination';

const isLoading = ref(false);

// Composable de paginación responsive
const { totalVisible, density } = useResponsivePagination();

// Definir la interfaz TransbankData
interface TransbankData {
  id: number;
  branch_office_id: number;
  branch_office: string;
  codigo_comercio: string;
  dte_code: string;
  address: string;
  region: string;
  commune: string;
  status: string;
  responsable: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Datos Transbank' });
const breadcrumbs = ref([
  {
    title: 'Datos Maestros',
    disabled: false,
    href: '#'
  },
  {
    title: 'Datos Transbank',
    disabled: true,
    href: '#'
  }
]);

// table data
const transbank_data = ref<TransbankData[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const formData = ref({
  branch_office_id: null // Campo para el ID de la sucursal
});
const branch_offices = ref([]); // Almacena las sucursales

const getTransbankData = async () => {
  isLoading.value = true;
  const token = localStorage.getItem('accessToken');

  try {
    const payload = {
      page: currentPage.value,
      items_per_page: itemsPerPage.value,
      branch_office_id: null
    };

    const response = await axios.post('http://127.0.0.1:8000/api/branch_office_transbank/', payload, {
      headers: {
        accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    });
    const data = response.data.message;
    console.log(data);
    transbank_data.value = data.data || data;
    totalItems.value = data.total_items || data.total || data.length;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de datos Transbank:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const searchForm = async () => {
  isLoading.value = true;
  const token = localStorage.getItem('accessToken');

  try {
    // Crear el payload con los datos de paginación y filtros
    const payload = {
      page: currentPage.value,
      items_per_page: itemsPerPage.value,
      branch_office_id: formData.value.branch_office_id || null
    };

    // Realizar la solicitud POST
    const response = await axios.post('http://127.0.0.1:8000/api/branch_office_transbank/', payload, {
      headers: {
        accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    // Asignar los datos de la respuesta a las variables correspondientes
    const data = response.data.message;
    transbank_data.value = data.data || data;
    totalItems.value = data.total_items || data.total || data.length;
  } catch (error) {
    // Manejo de errores
    console.error('Error al buscar datos Transbank:', error);
  } finally {
    isLoading.value = false;
  }
};

const resetSearch = () => {
  formData.value.branch_office_id = null;
  getTransbankData();
};

const getBranchOfficeTransbankData = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    branch_offices.value = response.data.message;
  } catch (error: unknown) {
    console.error('Error al obtener las sucursales:', error);

    if (axios.isAxiosError(error) && error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

// Verificar el estado al montar el componente
onMounted(() => {
  const createTransbankDataStatus = localStorage.getItem('create_transbank_data_status');
  if (createTransbankDataStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_transbank_data_status');
  }

  const editTransbankDataStatus = localStorage.getItem('edit_transbank_data_status');
  if (editTransbankDataStatus === '1') {
    alertMessage.value = 'Actualizado con éxito';
    localStorage.removeItem('edit_transbank_data_status');
  }

  getTransbankData();
  getBranchOfficeTransbankData();
});

watch(currentPage, () => {
  getTransbankData();
});
</script>

<template>
  <!-- ---------------------------------------------------- -->
  <!-- Table Transbank Data -->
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
                <v-btn color="warning" rounded="md" variant="flat" @click="resetSearch">
                  <SvgSprite name="custom-reload" style="width: 16px; height: 16px; margin-right: 8px;" />
                  Resetear
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-card>
      
      <v-card v-if="isLoading == false" variant="outlined" elevation="0" class="bg-surface mt-8">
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
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Código Comercio</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Código DTE</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Dirección</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Región</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Comuna</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Estado</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Responsable</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in transbank_data" :key="item.id">
              <td>{{ item.branch_office }}</td>
              <td>{{ item.codigo_comercio }}</td>
              <td>{{ item.dte_code }}</td>
              <td>{{ item.address }}</td>
              <td>{{ item.region }}</td>
              <td>{{ item.commune }}</td>
              <td>
                <v-chip 
                  :color="item.status === 'Activo' ? 'success' : 'error'" 
                  variant="flat" 
                  rounded="md" 
                  label 
                  size="small"
                >
                  {{ item.status }}
                </v-chip>
              </td>
              <td>{{ item.responsable }}</td>
            </tr>
          </tbody>
        </v-table>
        
        <!-- Paginación -->
        <v-pagination
          v-if="totalItems > 0"
          v-model="currentPage"
          :length="Math.ceil(totalItems / itemsPerPage)"
          :total-visible="totalVisible"
          :density="density"
          class="mt-4"
        />
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>
