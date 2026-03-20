<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

// Router
const router = useRouter();
const { totalVisible, density } = useResponsivePagination();

// Interfaces
interface Collection {
  id: number;
  branch_office: string;
  cashier: string;
  cash_gross_amount: number;
  card_gross_amount: number;
  total_tickets: number;
  added_date: string;
  dtes_cash_total: number;
    dtes_card_total: number;
    dtes_total_tickets: number;
}

interface BranchOffice {
  id: number;
  branch_office: string;
}

interface Cashier {
  id: number;
  caashier: string;
}

// Common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// Breadcrumb configuration
const page = ref({ title: 'Detalle de Recaudaciones' });
const breadcrumbs = ref([
  { title: 'Resumenes', disabled: false, href: '#' },
  { title: 'Detalle de Recaudaciones', disabled: true, href: '#' }
]);

// Data references
const collections = ref<Collection[]>([]);
const branch_offices = ref<BranchOffice[]>([]);
const cashiers = ref<Cashier[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const formData = ref({
  branch_office_id: null as number | null,
  cashier_id: null as number | null,
  added_date: ''
});

const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const formatDate = (date: string): string => {
  if (!date) return ''; // Si no hay fecha, retorna vacío
  const parts = date.split('-'); // Separa la fecha en partes
  return `${parts[2]}-${parts[1]}-${parts[0]}`; // Devuelve el formato DD-MM-YYYY
};

const handleBranchOfficeChange = () => {
  console.log('Cambio de sucursal detectado, limpiando caja.');
  formData.value.cashier_id = null;
  cashiers.value = [];
  getCashiers();
};

const getCollections = async () => {
  try {
    const payload = { page: currentPage.value };
    const response = await axios.post('http://127.0.0.1:8000/api/collections/detail', payload, {
      headers: { accept: 'application/json' }
    });
    const data = response.data.message;
    collections.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    console.error('Error al obtener las recaudaciones:', error);
    if ((error as any)?.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const getBranchOffices = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    branch_offices.value = response.data.message;
  } catch (error: unknown) {
    console.error('Error al obtener sucursales:', error);
  }
};

const getCashiers = async () => {
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/cashiers/' + formData.value.branch_office_id, {
      headers: {
        accept: 'application/json'
      }
    });

    const data = response.data.message;
    console.log(data);
    if (data == 'No data found') {
      cashiers.value = [];
    } else {
      cashiers.value = data;
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de cajas:', error);
    }
  }
};

const searchForm = async () => {
  try {
    const payload = {
      page: currentPage.value,
      ...formData.value
    };

    const response = await axios.post('http://127.0.0.1:8000/api/collections/detail/search', payload, {
      headers: {
        accept: 'application/json'
      }
    });

    const data = response.data.message;
    collections.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    console.error('Error al buscar las recaudaciones:', error);
  }
};

const refreshForm = async () => {
  formData.value = {
    branch_office_id: null,
    cashier_id: null,
    added_date: ''
  };
  getCollections();
};

onMounted(() => {
  getCollections();
  getBranchOffices();
});

const hasActiveFilters = (): boolean => {
  return formData.value.branch_office_id !== null || formData.value.cashier_id !== null || formData.value.added_date !== '';
};

watch(currentPage, () => {
  if (hasActiveFilters()) {
    searchForm();
  } else {
    getCollections();
  }
});

watch(
  () => formData.value.branch_office_id,
  (newValue, oldValue) => {
    console.log('Cambio detectado en branch_office_id:', { oldValue, newValue });

    if (newValue !== null) {
      formData.value.cashier_id = null; // Limpia la caja seleccionada
      cashiers.value = []; // Limpia las cajas visualmente
      getCashiers(); // Carga las cajas de la sucursal seleccionada
    }
  }
);
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />

  <v-row>
    <v-alert v-if="alertMessage" type="success">{{ alertMessage }}</v-alert>

    <v-col cols="12">
      <v-card variant="flat" rounded="lg">
        <v-card class="mb-4" variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Buscador</h5>
          </div>
          <v-divider />
          <v-card-text>
            <v-row>
              <v-col cols="12" lg="4">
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
                  @change="handleBranchOfficeChange"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-select
                  color="primary"
                  label="Selecciona una Caja"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.cashier_id"
                  :items="cashiers"
                  item-title="cashier"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha"
                  variant="outlined"
                  density="comfortable"
                  aria-label="added_date"
                  type="date"
                  hide-details
                  v-model="formData.added_date"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" class="text-end">
                <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="searchForm"><SvgSprite name="custom-search" style="width: 16px; height: 16px; margin-right: 8px;" />Buscar </v-btn>
                <v-btn color="warning" rounded="md" variant="flat" class="me-4" @click="refreshForm"><SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />Refrescar </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-card>
      <v-card variant="outlined" elevation="1" class="bg-surface">
        <v-toolbar flat rounded="md" density="comfortable" class="stickyHeader bg-containerBg">
          <v-toolbar-title class="text-h5">Datos</v-toolbar-title>
        </v-toolbar>
        <v-divider />
        <v-table class="bordered-table rounded-0" hover>
          <thead>
            <tr>
              <th>Sucursal</th>
              <th>Caja</th>
              <th>Monto Efectivo Recaudación</th>
              <th>Monto Tarjeta Recaudación</th>
              <th>Tickets Recaudación</th>
              <th>Monto Efectivo Dte</th>
              <th>Monto Tarjeta Dte</th>
              <th>Tickets Dte</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="collection in collections" :key="collection.id">
              <td style="font-size: 12px !important">{{ collection.branch_office }}</td>
              <td style="font-size: 12px !important">{{ collection.cashier }}</td>
              <td style="font-size: 12px !important">$. {{ formatNumber(collection.cash_gross_amount) }}</td>
              <td style="font-size: 12px !important">$. {{ formatNumber(collection.card_gross_amount) }}</td>
              <td style="font-size: 12px !important">{{ collection.total_tickets }}</td>
              <td style="font-size: 12px !important">$. {{ formatNumber(collection.dtes_cash_total) }}</td>
              <td style="font-size: 12px !important">$. {{ formatNumber(collection.dtes_card_total) }}</td>
              <td style="font-size: 12px !important">{{ collection.dtes_total_tickets }}</td>
              <td style="font-size: 12px !important">{{ formatDate(collection.added_date) }}</td>
            </tr>
          </tbody>
        </v-table>

        <!-- Paginación -->
        <v-pagination v-if="totalItems > 0" v-model="currentPage" :length="Math.ceil(totalItems / itemsPerPage)"           :total-visible="totalVisible"
          :density="density" />
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.stickyHeader {
  position: sticky;
  top: 0;
  z-index: 1;
}
</style>


