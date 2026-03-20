<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter();

// Configuración responsive
const { totalVisible, density } = useResponsivePagination();

// Definir las interfaces
interface Movement {
  id: number;
  type_id: number;
  branch_office_id: number;
  branch_office_name: string;
  supplier_id: number | null;
  supplier_name: string | null;
  status_id: number;
  added_date: string;
}

interface BranchOffice {
  id: number;
  branch_office: string;
  address: string;
  status_id: number;
  visibility_id: number;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

// theme breadcrumb
const page = ref({ title: 'Movimientos' });
const breadcrumbs = ref([
  {
    title: 'Inventario',
    disabled: false,
    href: '#'
  },
  {
    title: 'Movimientos',
    disabled: true,
    href: '#'
  }
]);

// Data
const movements = ref<Movement[]>([]);
const branchOffices = ref<BranchOffice[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const loading = ref(false);
const isSearching = ref(false);
const searchActive = ref(false);
const alertMessage = ref<string>('');

// Form data for filters
const formData = ref({
  branch_office_id: '',
  type_id: ''
});

// Type options
const typeOptions = ref([
  { value: '', text: '- Todos -' },
  { value: '1', text: 'Entrada' },
  { value: '2', text: 'Salida' },
  { value: '3', text: 'Ajuste de Entrada' },
  { value: '4', text: 'Ajuste de Salida' }
]);

// Branch office options for select
const branchOfficeOptions = ref([
  { value: '', text: '- Todas las Sucursales -' }
]);

const formatDate = (dateString: string | null): string => {
  if (!dateString) return 'N/A';
  
  try {
    // El formato viene como "dd-mm-yyyy hh:mm:ss" o "dd-mm-yyyy"
    // Retornamos solo la parte de la fecha en formato dd-mm-yyyy
    const [datePart] = dateString.split(' ');
    return datePart; // Retorna directamente dd-mm-yyyy
  } catch {
    return 'N/A';
  }
};

const getTypeText = (typeId: number): string => {
  switch (typeId) {
    case 1: return 'Entrada';
    case 2: return 'Salida';
    case 3: return 'Ajuste de Entrada';
    case 4: return 'Ajuste de Salida';
    default: return 'Desconocido';
  }
};

const getTypeColor = (typeId: number): string => {
  switch (typeId) {
    case 1: return 'success';    // Entrada - Verde
    case 2: return 'error';      // Salida - Rojo
    case 3: return 'info';       // Ajuste de Entrada - Azul
    case 4: return 'warning';    // Ajuste de Salida - Amarillo
    default: return 'grey';
  }
};

const getStatusText = (statusId: number, typeId: number): string => {
  // Si no es salida (type_id !== 2), mostrar "No Aplica"
  if (typeId !== 2) {
    return 'No Aplica';
  }
  
  switch (statusId) {
    case 15: return 'Imputado';
    case 17: return 'Enviado';
    default: return '';
  }
};

const getStatusColor = (statusId: number, typeId: number): string => {
  // Si no es salida (type_id !== 2), mostrar gris
  if (typeId !== 2) {
    return 'grey';
  }
  
  switch (statusId) {
    case 15: return 'success';    // Imputado - Verde
    case 17: return 'error';      // Enviado - Rojo
    default: return 'purple';     // Sin estatus - Morado
  }
};

const getBranchOffices = async () => {
  try {
    const accessToken = localStorage.getItem('accessToken');
    
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    const data = response.data.message;
    branchOffices.value = data || [];
    
    // Actualizar las opciones para el select
    branchOfficeOptions.value = [
      { value: '', text: '- Todas las Sucursales -' },
      ...data.map((office: BranchOffice) => ({
        value: office.id.toString(),
        text: office.branch_office
      }))
    ];
    
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al cargar sucursales:', error);
    }
  }
};

const getMovements = async () => {
  loading.value = true;
  alertMessage.value = '';

  try {
    const accessToken = localStorage.getItem('accessToken');
    
    const payload = {
      branch_office_id: formData.value.branch_office_id ? parseInt(formData.value.branch_office_id) : null,
      type_id: formData.value.type_id ? parseInt(formData.value.type_id) : null,
      page: currentPage.value,
      items_per_page: itemsPerPage.value
    };

    const response = await axios.post('http://127.0.0.1:8000/api/movements/', payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      }
    });

    const data = response.data.message;
    movements.value = data.data || [];
    totalItems.value = data.total_items || 0;
    
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al cargar movimientos:', error);
      alertMessage.value = 'Error al cargar los movimientos. Por favor, inténtalo de nuevo.';
    }
  } finally {
    loading.value = false;
  }
};

const searchMovements = async () => {
  isSearching.value = true;
  currentPage.value = 1;
  searchActive.value = true;
  await getMovements();
  isSearching.value = false;
};

const refreshMovements = async () => {
  // Reset form and search
  formData.value = {
    branch_office_id: '',
    type_id: ''
  };
  currentPage.value = 1;
  searchActive.value = false;
  await getMovements();
};

const addMovement = () => {
  router.push('/inventory/movements/create');
};

const addMassiveMovement = () => {
  router.push('/inventory/movements/massive');
};

const imputeMovement = (movementId: number) => {
  router.push(`/inventory/movements/impute/${movementId}`);
};

onMounted(() => {
  getBranchOffices();
  getMovements();
});

watch(currentPage, () => {
  getMovements();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
  <v-row>
    <v-alert v-if="alertMessage" type="error" class="mb-4">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12">
      <div v-if="loading" class="d-flex justify-center my-4">
        <img src="/public/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="loading == false" variant="outlined" elevation="1" class="bg-surface">
        <v-card-text>
          <v-row>
            <v-col cols="12" lg="4">
              <v-label class="mb-2">Sucursal</v-label>
              <v-select
                v-model="formData.branch_office_id"
                :items="branchOfficeOptions"
                item-title="text"
                item-value="value"
                color="primary"
                label="Seleccione sucursal"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-select>
            </v-col>

            <v-col cols="12" lg="4">
              <v-label class="mb-2">Tipo</v-label>
              <v-select
                v-model="formData.type_id"
                :items="typeOptions"
                item-title="text"
                item-value="value"
                color="primary"
                label="Seleccione tipo"
                density="comfortable"
                variant="outlined"
                hide-details
              ></v-select>
            </v-col>

            <v-col cols="12" lg="4">
              <!-- Columna vacía para mantener la estructura de 3 columnas -->
            </v-col>

            <v-col cols="12" class="text-end">
              <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="searchMovements" :loading="isSearching">
                <SvgSprite name="custom-search-normal-1" style="width: 16px; height: 16px; margin-right: 8px;" />
                Buscar
              </v-btn>
              <v-btn color="warning" rounded="md" @click="refreshMovements" variant="flat">
                <SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />
                Refrescar
              </v-btn>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-col>

    <v-col cols="12">
      <v-card v-if="loading == false" variant="outlined" elevation="1" class="bg-surface mt-8">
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
            <v-btn @click="addMovement" variant="flat" color="primary" size="small" rounded="md" class="me-2">
              <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
              Agregar
            </v-btn>
            <v-btn @click="addMassiveMovement" variant="flat" color="secondary" size="small" rounded="md">
              <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
              Agregar Masivo
            </v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Id</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Tipo</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Estatus</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="movement in movements" :key="movement.id">
              <td>{{ movement.id }}</td>
              <td>
                <v-chip
                  :color="getTypeColor(movement.type_id)"
                  variant="flat"
                  rounded="md"
                  label
                  size="small"
                  style="font-size: 8px !important;"
                >
                  {{ getTypeText(movement.type_id) }}
                </v-chip>
              </td>
              <td>{{ movement.branch_office_name }}</td>
              <td>{{ formatDate(movement.added_date) }}</td>
              <td>
                <v-chip
                  :color="getStatusColor(movement.status_id, movement.type_id)"
                  variant="flat"
                  rounded="md"
                  label
                  size="small"
                  style="font-size: 8px !important;"
                >
                  {{ getStatusText(movement.status_id, movement.type_id) }}
                </v-chip>
              </td>
              <td>
                <v-btn
                  v-if="movement.type_id === 2 && movement.status_id !== 15"
                  color="primary"
                  aria-label="button"
                  variant="flat"
                  icon
                  rounded="md"
                  class="mx-2"
                  @click="imputeMovement(movement.id)"
                >
                  <SvgSprite name="custom-eye" style="width: 20px; height: 20px" />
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
          :total-visible="totalVisible"
          :density="density"
        />
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.stickyHeader {
  position: sticky !important;
  top: 0;
  z-index: 10;
}
</style>
