<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

// Router
const router = useRouter();

// Configuración de paginación responsive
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
  updated_date: string;
}

interface BranchOffice {
  id: number;
  branch_office: string;
}

interface Cashier {
  id: number;
  caashier: string;
}

const selectedMonth = ref(new Date().getMonth() + 1); // 1-12
const selectedYear = ref(new Date().getFullYear());

// Common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const grossTotal = computed(() => {
  console.log(collections.value);
  return collections.value.reduce((sum, item) => {
    if (!item.added_date) return sum;

    const date = new Date(item.added_date); // Ej: '2025-08-04'
    const itemMonth = date.getMonth() + 1; // getMonth() es 0-indexed
    const itemYear = date.getFullYear();

    if (itemMonth === selectedMonth.value && itemYear === selectedYear.value) {
      const cash = Number(item.cash_gross_amount) || 0;
      const card = Number(item.card_gross_amount) || 0;
      return sum + cash + card;
    }
    console.log(sum);
    return sum;
  }, 0);
});

// Calcula los totales de la tabla filtrada
const tableTotals = computed(() => {
  let efectivo = 0;
  let tarjeta = 0;
  let total = 0;
  let tickets = 0;
  collections.value.forEach(item => {
    efectivo += Number(item.cash_gross_amount) || 0;
    tarjeta += Number(item.card_gross_amount) || 0;
    total += (Number(item.cash_gross_amount) || 0) + (Number(item.card_gross_amount) || 0);
    tickets += Number(item.total_tickets) || 0;
  });
  return {
    efectivo,
    tarjeta,
    total,
    tickets
  };
});

const showTotalsRow = computed(() => {
  return (
    searchActive.value &&
    !!formData.value.branch_office_id &&
    !!formData.value.added_date
  );
});

// Breadcrumb configuration
const page = ref({ title: 'Recaudaciones' });
const breadcrumbs = ref([
  { title: 'Resumenes', disabled: false, href: '#' },
  { title: 'Recaudaciones', disabled: true, href: '#' }
]);

// Data references
const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);
const collections = ref<Collection[]>([]);
const branch_offices = ref<BranchOffice[]>([]);
const cashiers = ref<Cashier[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const totalCollections = ref<number>(0);
const formData = ref({
  branch_office_id: null as number | null,
  cashier_id: null as number | null,
  added_date: ''
});
const rol_id = ref<number | null>(Number(localStorage.getItem('rolId')) || null);

const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const handleBranchOfficeChange = () => {
  console.log('Cambio de sucursal detectado, limpiando caja.');
  formData.value.cashier_id = null;
  cashiers.value = [];
  getCashiers();
};

const getCollections = async () => {
  isLoading.value = true;

  try {
    const payload = { page: currentPage.value };
    const token = localStorage.getItem('accessToken');
    const response = await axios.post('http://127.0.0.1:8000/api/collections/', payload, {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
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
  } finally {
    isLoading.value = false;
  }
};

const getTotalCollections = async () => {
  try {
    const payload = { page: currentPage.value };
    const token = localStorage.getItem('accessToken');
    const response = await axios.get('http://127.0.0.1:8000/api/collections/total_collections/' + localStorage.getItem('rolId'), payload, {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    const data = response.data.message;

    totalCollections.value = data;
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
  isSearching.value = true;
  isLoading.value = true;
  searchActive.value = true;

  try {
    const payload = {
      page: currentPage.value,
      ...formData.value
    };

    const token = localStorage.getItem('accessToken');
    const response = await axios.post('http://127.0.0.1:8000/api/collections/search', payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const data = response.data.message;
    collections.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    console.error('Error al buscar las recaudaciones:', error);
  } finally {
    isSearching.value = false;
    isLoading.value = false;
  }
};

const refreshForm = async () => {
  isRefreshing.value = true;
  isLoading.value = true;
  formData.value = {
    branch_office_id: null,
    cashier_id: null,
    added_date: ''
  };
  searchActive.value = false;
  currentPage.value = 1;
  await getCollections();
  isRefreshing.value = false;
  isLoading.value = false;
};

onMounted(() => {
  const createCollectionStatus = localStorage.getItem('create_collection_status');
  if (createCollectionStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_collection_status');
  }

  getCollections();
  getBranchOffices();
  getTotalCollections();
});

const hasActiveFilters = (): boolean => {
  return formData.value.branch_office_id !== null || formData.value.cashier_id !== null || formData.value.added_date !== '';
};

function formatDate(dateData: string): string {
  const parts = dateData.split("-"); // ["2025", "08", "12"]
  if (parts.length !== 3) return dateData; // Si no tiene formato válido
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  return date
    .toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    })
    .replace(/\//g, '-')
    .replace(',', '');
}

const redcomercioRefresh = async () => {
  isLoading.value = true;

  try {
    const response = await axios.get('http://127.0.0.1:8000/api/redcomercio_data/refresh', {
      headers: { accept: 'application/json' }
    });
  } catch (error) {
    console.error('Error al refrescar el redcomercio:', error);
  } finally {
    isLoading.value = false;
  }
};

const refreshCollections = () => {
  router.push('/collections/refresh');
};

const refreshCollectionsCron = async () => {
  isLoading.value = true;

  try {
    const response = await axios.get('http://127.0.0.1:8000/api/collections/cron', {
      headers: { accept: 'application/json' }
    });
    
    if (response.data && response.data.message) {
      alert(response.data.message); // Mostrar el mensaje de respuesta
      // Recargar las recaudaciones después del cron
      await getCollections();
    }
  } catch (error) {
    console.error('Error al refrescar las recaudaciones:', error);
    alert('Error al refrescar las recaudaciones');
  } finally {
    isLoading.value = false;
  }
};

function truncateText(text, length) {
  if (!text) return '';
  return text.length > length ? text.substring(0, length) + '...' : text;
}

const createManualCollection = () => {
  router.push('/collection/manual'); // Redirigir a la página de creación de contratos
};

const editCollection = (id: number) => {
  router.push('/collection/edit/' + id);
};

const deleteCollection = async (id: number) => {
  isLoading.value = true;
  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return; // Salir si el usuario cancela

  try {
    const response = await axios.delete('http://127.0.0.1:8000/api/collections/delete/' + id, {
      headers: {
        accept: 'application/json'
      }
    });

    const data = response.data.message;

    if (data === 'success') {
      alertMessage.value = 'Recaudación borrada con éxito';
      // Forzar reactividad
      collections.value = []; // Limpia el array primero
      await getCollections(); // Obtón los contratos nuevamente
    } else {
      alertMessage.value = 'Error al borrar la recaudación';
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al borrar la recaudación:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

watch(currentPage, async () => {
  isLoading.value = true;
  if (searchActive.value) {
    await searchForm();
  } else {
    await getCollections();
  }
  isLoading.value = false;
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
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <template v-else>
        <v-card v-if="isLoading == false" variant="flat" rounded="lg">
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
        <v-card v-if="isLoading == false" variant="outlined" elevation="1" class="bg-surface">
          <v-toolbar
            flat
            rounded="md"
            density="comfortable"
            class="stickyHeader bg-containerBg"
          >
            <v-row
              class="w-100 ma-0"
              align="center"
            >
              <!-- Recaudación -->
              <v-col
                cols="12"
                md="4"
                class="order-1 order-md-1 text-center text-md-start"
                :class="$vuetify.display.mdAndDown ? 'pt-10' : ''"
              >
                <v-toolbar-title
                  class="text-h5"
                >
             
                </v-toolbar-title>
              </v-col>

              <!-- Botones -->
              <v-col
                cols="12"
                md="8"
                class="order-2 order-md-2 text-center text-md-end"
                v-if="!$vuetify.display.smAndDown"
              >
                <v-btn
                  color="success"
                  rounded="md"
                  variant="flat"
                  class="me-2"
                  size="small"
                  @click="redcomercioRefresh"
                  v-if="rol_id == 1 || rol_id == 2"
                >
                  <SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />
                  Refrescar RedComercio
                </v-btn>
                <v-btn
                  color="info"
                  rounded="md"
                  variant="flat"
                  class="me-2"
                  size="small"
                  @click="refreshCollections"
                  v-if="rol_id == 1 || rol_id == 2"
                >
                  <SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />
                  Refrescar Recaudaciones
                </v-btn>
                <v-btn
                  color="warning"
                  rounded="md"
                  variant="flat"
                  size="small"
                  @click="createManualCollection"
                  v-if="rol_id == 1 || rol_id == 2"
                >
                  <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
                  Agregar
                </v-btn>
              </v-col>
            </v-row>
          </v-toolbar>

          <v-divider />
          <v-table class="bordered-table rounded-0" hover>
            <thead>
              <tr>
                <th>Sucursal</th>
                <th>Caja</th>
                <th>Monto Efectivo</th>
                <th>Monto Tarjeta</th>
                <th>Total</th>
                <th>Tickets</th>
                <th>Fecha</th>
                <th>Actualización</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="collection in collections" :key="collection.id">
                <td style="font-size: 12px !important">{{ collection.branch_office }}</td>
                <td style="font-size: 12px !important">{{ truncateText(collection.cashier, 40) }}</td>
                <td style="font-size: 12px !important">$. {{ formatNumber(collection.cash_gross_amount) }}</td>
                <td style="font-size: 12px !important">$. {{ formatNumber(collection.card_gross_amount) }}</td>
                <td style="font-size: 12px !important">$. {{ formatNumber(collection.cash_gross_amount + collection.card_gross_amount) }}</td>
                <td style="font-size: 12px !important">{{ collection.total_tickets }}</td>
                <td style="font-size: 12px !important">{{ formatDate(collection.added_date) }}</td>
                <td style="font-size: 12px !important">{{ formatDateTime(collection.updated_date) }}</td>
                <td>
                  <v-btn
                    color="success"
                    aria-label="button"
                    variant="flat"
                    icon
                    rounded="md"
                    class="mx-2"
                    @click="editCollection(collection.id)"
                    v-if="rol_id == 1 || rol_id == 2"
                  >
                    <SvgSprite name="custom-edit" style="width: 20px; height: 20px" />
                  </v-btn>
                </td>
              </tr>
              <tr v-if="showTotalsRow && collections.length > 0">
                <td colspan="2" style="font-weight: bold; font-size: 12px;">Total</td>
                <td style="font-weight: bold; font-size: 12px;">$. {{ formatNumber(tableTotals.efectivo) }}</td>
                <td style="font-weight: bold; font-size: 12px;">$. {{ formatNumber(tableTotals.tarjeta) }}</td>
                <td style="font-weight: bold; font-size: 12px;">$. {{ formatNumber(tableTotals.total) }}</td>
                <td style="font-weight: bold; font-size: 12px;">{{ tableTotals.tickets }}</td>
                <td colspan="3"></td>
              </tr>
            </tbody>
          </v-table>

          <!-- Paginación -->
          <v-pagination v-if="totalItems > 0" v-model="currentPage" :length="Math.ceil(totalItems / itemsPerPage)"           :total-visible="totalVisible"
          :density="density" />
        </v-card>
      </template>
    </v-col>
  </v-row>
</template>

<style scoped>
.stickyHeader {
  position: sticky;
  top: 0;
  z-index: 1;
}

.text-h5 {
  font-size: 12px !important;
}

.toolbar-sm {
  min-height: 100px; /* o el alto que quieras */
}

.row-sm {
  min-height: 100px; /* Ajusta el alto que quieras */
}

</style>


