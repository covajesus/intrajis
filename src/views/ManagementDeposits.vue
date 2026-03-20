<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter(); // Inicializa el router

// Configuración responsive
const { totalVisible, density } = useResponsivePagination();

// Definir la interfaz Contract
interface Deposit {
  id: number;
  branch_office: string;
  deposited_amount: number;
  collection_amount: number;
  status_id: number;
  collection_date: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Depósitos' });
const breadcrumbs = ref([
  {
    title: 'Gestión',
    disabled: false,
    href: '#'
  },
  {
    title: 'Depósitos',
    disabled: true,
    href: '#'
  }
]);

const createDeposit = () => {
  router.push('/deposit/create');
};

const statuses = [
  { id: 1, status: 'No Revisado' },
  { id: 6, status: 'Revisada' },
  { id: 3, status: 'Rechazada' },
];

const reviewDeposit = (id: number) => {
  // Guardar la página actual en localStorage
  console.log('Guardando página desde reviewDeposit:', currentPage.value);
  localStorage.setItem('deposit_return_page', currentPage.value.toString());
  
  // Guardar el estado de búsqueda y los datos del formulario si hay búsqueda activa
  if (searchActive.value) {
    localStorage.setItem('deposit_search_active', 'true');
    localStorage.setItem('deposit_form_data', JSON.stringify(formData.value));
    console.log('Guardando datos de búsqueda:', formData.value);
  } else {
    // Limpiar datos de búsqueda si no hay búsqueda activa
    localStorage.removeItem('deposit_search_active');
    localStorage.removeItem('deposit_form_data');
  }
  
  console.log('Página guardada en localStorage:', localStorage.getItem('deposit_return_page'));
  router.push('/deposit/review/' + id);
};

// table data
const deposits = ref<Deposit[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const branch_offices = ref([]);
const isRestoring = ref(false); // Para evitar watch durante restauración de página
const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);
const rolId = localStorage.getItem('rolId');

const formData = ref({
  branch_office_id: null as number | null,
  since: null as string | null,
  until: null as string | null,
  status_id: null as number | null,
});

const deleteDeposit = async (id: number) => {
  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return; // Salir si el usuario cancela

  try {
    isLoading.value = true; // Mostrar el loader
    const response = await axios.delete('http://127.0.0.1:8000/api/deposits/delete/' + id, {
      headers: {
        accept: 'application/json'
      }
    });

    const data = response.data.message;

    if (data.status === 'success') {
      alertMessage.value = 'Depósito eliminado con éxito';
      deposits.value = [];
      await getDeposits();
    } else {
      alertMessage.value = 'Error al eliminar el depósito';
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al eliminar el depósito:', error);
    }
  } finally {
    isLoading.value = false; // Ocultar el loader
  }
};

const getDeposits = async (filters = {}, page?: number | null) => {
  isLoading.value = true;
  try {
    const pageToUse = page || currentPage.value;
    const dataToSend = { 
      page: pageToUse,
      ...filters
    };
    const token = localStorage.getItem('accessToken');
    
    const response = await axios.post(
      'http://127.0.0.1:8000/api/deposits/',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`,

        },
      }
    );
    
    const data = response.data.message;
    console.log(data);
    deposits.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de contratos:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const formatDate = (date: string): string => {
  if (!date) return ''; // Si no hay fecha, retorna vacío
  
  // Aseguramos que la fecha está en formato ISO (yyyy-mm-ddThh:mm:ss)
  const dateObj = new Date(date); 
  
  // Verificamos si la fecha es válida
  if (isNaN(dateObj.getTime())) return ''; 

  const day = String(dateObj.getDate()).padStart(2, '0'); // Agrega un 0 al día si es un solo dígito
  const month = String(dateObj.getMonth() + 1).padStart(2, '0'); // Agrega un 0 al mes si es un solo dígito
  const year = dateObj.getFullYear(); // Obtiene el año
  
  return `${day}-${month}-${year}`; // Devuelve el formato DD-MM-YYYY
};

const searchForm = async () => {
  isSearching.value = true;
  isLoading.value = true;
  searchActive.value = true;
  try {
    // Crear el objeto de datos a enviar
    const token = localStorage.getItem('accessToken');
    const payload = {
      page: currentPage.value,
      ...formData.value,
    };
    console.log(payload);
    // Realizar la solicitud
    const response = await axios.post('http://127.0.0.1:8000/api/deposits/', payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    // Asignar los datos de la respuesta a las variables correspondientes
    const data = response.data.message;
    deposits.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    // Manejo de errores
    console.error('Error al buscar el contrato:', error);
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
    since: null,
    until: null,
    status_id: null
  };
  searchActive.value = false;
  currentPage.value = 1;
  await getDeposits();
  isRefreshing.value = false;
  isLoading.value = false;
};

const getBranchOffices = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    branch_offices.value = response.data.message || [];
  } catch (error: any) {
    console.error('Error al obtener las sucursales:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const branchOfficesWithAll = computed(() => {
  if (branch_offices.value) {
    return [
      { id: null, branch_office: 'Todas las Sucursales' },
      ...branch_offices.value,
    ];
  } else {
    return [];
  }
});

// función para formatear números con puntos de miles
const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

onMounted(async () => {
  const createBankStatementStatus = localStorage.getItem('create_bank_statement_status');
  if (createBankStatementStatus === '1') {
    alertMessage.value = 'Cartola bancaria cargada con éxito';
    localStorage.removeItem('create_bank_statement_status');
  }

  const createDepositStatementStatus = localStorage.getItem('create_deposit_status');
  if (createDepositStatementStatus === '1') {
    alertMessage.value = 'Depósito bancario cargado con éxito';
    localStorage.removeItem('create_deposit_status');
  }

  const acceptDepositStatus = localStorage.getItem('accept_deposit_status');
  if (acceptDepositStatus === '1') {
    alertMessage.value = 'Depósito aceptado exitosamente';
    localStorage.removeItem('accept_deposit_status');
  }

  const reviewDepositStatus = localStorage.getItem('review_deposit_status');
  if (reviewDepositStatus === '1') {
    alertMessage.value = 'Depósito revisado exitosamente';
    localStorage.removeItem('review_deposit_status');
  }

  const rejectDeposit = localStorage.getItem('reject_deposit_status');
  if (rejectDeposit === '1') {
    alertMessage.value = 'Depósito rechazado exitosamente';
    localStorage.removeItem('reject_deposit_status');
  }

  await getBranchOffices();

  // Verificar si hay una página guardada en localStorage
  const savedPage = localStorage.getItem('deposit_return_page');
  const savedSearchActive = localStorage.getItem('deposit_search_active');
  const savedFormData = localStorage.getItem('deposit_form_data');
  
  console.log('Verificando página guardada de depósitos:', savedPage);
  console.log('Verificando búsqueda activa guardada:', savedSearchActive);
  
  if (savedPage) {
    console.log('Regresando a la página de depósitos:', savedPage);
    isRestoring.value = true; // Activar flag de restauración
    
    // Restaurar datos de búsqueda si existen
    if (savedSearchActive === 'true' && savedFormData) {
      try {
        formData.value = JSON.parse(savedFormData);
        searchActive.value = true;
        console.log('Datos de búsqueda restaurados:', formData.value);
        
        // Limpiar datos guardados
        localStorage.removeItem('deposit_search_active');
        localStorage.removeItem('deposit_form_data');
        localStorage.removeItem('deposit_return_page');
        
        currentPage.value = parseInt(savedPage);
        await searchForm(); // Ejecutar búsqueda con los datos restaurados
      } catch (error) {
        console.error('Error al restaurar datos de búsqueda:', error);
        // En caso de error, hacer carga normal
        localStorage.removeItem('deposit_return_page');
        currentPage.value = parseInt(savedPage);
        await getDeposits({}, parseInt(savedPage));
      }
    } else {
      // No hay búsqueda activa, restaurar solo la página
      localStorage.removeItem('deposit_return_page');
      currentPage.value = parseInt(savedPage);
      await getDeposits({}, parseInt(savedPage));
    }
    
    isRestoring.value = false; // Desactivar flag de restauración
  } else {
    // Primera carga normal
    await getDeposits();
  }
});

const processDepositBankStatement = async () => {
  alertMessage.value = '';
  isLoading.value = true;

  try {
    const response = await axios.get('http://127.0.0.1:8000/api/bank_statements/compare_update_deposits', {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    alertMessage.value = 'Cartola procesada correctamente.';
  } catch (error) {
    console.error('Error al guardar la cartola:', error);
    alert('Error al subir el archivo o guardar la cartola.');
  } finally {
    isLoading.value = false;
  }
};

const createDepositBankStatement = () => {
  router.push('/bank_statement_deposit/create');
};

watch(currentPage, async () => {
  // No ejecutar el watch durante la restauración del estado
  if (isRestoring.value) {
    console.log('Watch de depósitos bloqueado durante restauración');
    return;
  }
  
  isLoading.value = true;
  const hasFilters =
    formData.value.branch_office_id !== null ||
    formData.value.since !== null ||
    formData.value.until !== null ||
    formData.value.status_id !== null;

  if (searchActive.value && hasFilters) {
    await searchForm();
  } else {
    await getDeposits();
  }
  isLoading.value = false;
});
</script>

<template>
  <!-- ---------------------------------------------------- -->
  <!-- Table Contracts -->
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
              <v-col cols="12" lg="3">
                <v-label class="mb-2">Sucursal</v-label>
                <v-select
                  color="primary"
                  label="Selecciona una Sucursal"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.branch_office_id"
                  :items="branchOfficesWithAll"
                  item-title="branch_office"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="3">
                <v-label class="mb-2">Desde</v-label>
                <v-text-field
                  v-model="formData.since"
                  type="date"
                />
              </v-col>
              <v-col cols="12" lg="3">
                <v-label class="mb-2">Hasta</v-label>
                <v-text-field
                  v-model="formData.until"
                  type="date"
                />
              </v-col>
              
              <v-col cols="12" lg="3">
                <v-label class="mb-2">Estatus</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Estatus"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.status_id"
                  :items="statuses"
                  item-title="status"
                  item-value="id"
                >
                </v-select>
              </v-col>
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
          <template v-slot:append>
            <v-btn @click="createDeposit" variant="flat" color="primary" size="small" rounded="md">
              <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
              Agregar
            </v-btn>
            <v-btn @click="createDepositBankStatement" v-if="rolId == 1 || rolId == 2" variant="flat" color="error" size="small" rounded="md" class="ml-2">
              <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
              Agregar Cartola
            </v-btn>
            <v-btn @click="processDepositBankStatement" v-if="rolId == 1 || roldId == 2" variant="flat" color="warning" size="small" rounded="md" class="ml-2">
              Procesar Cartola
            </v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Depositado</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Recaudado</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Estatus</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha de Recaudación</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="deposit in deposits" :key="deposit.id">
              <td style="font-size:10px !important;">{{ deposit.branch_office }}</td>
              <td style="font-size:10px !important;">$. {{ formatNumber(deposit.deposited_amount) }}</td>
              <td style="font-size:10px !important;">$. {{ formatNumber(deposit.collection_amount) }}</td>
              <td style="font-size:10px !important;">
                <v-chip color="primary" variant="flat" rounded="md" label v-if="deposit.status_id === 1" size="small" style="font-size: 8px !important;"> No Revisado </v-chip>
                <v-chip color="error" variant="flat" rounded="md" label v-if="deposit.status_id === 3" size="small" style="font-size: 8px !important;"> Rechazada </v-chip>
                <v-chip color="success" variant="flat" rounded="md" label v-if="deposit.status_id === 6" size="small" style="font-size: 8px !important;"> Revisado </v-chip>
              </td>
              <td style="font-size:10px !important;">{{ deposit.collection_date }}</td>
              <td>
                <v-btn 
                  color="primary" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2"
                  v-if="deposit.status_id === 6 || deposit.status_id === 3"
                  title="Ver depósito"
                  @click="reviewDeposit(deposit.id)"
                >
                  <SvgSprite 
                    name="custom-search" 
                    style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn 
                  color="warning" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2"
                  v-if="deposit.status_id === 1 && (rolId == 1 || rolId == 2)"
                  title="Editar depósito"
                  @click="reviewDeposit(deposit.id)"
                >
                  <SvgSprite 
                    name="custom-edit" 
                    style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn 
                  color="error" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2"
                  v-if="deposit.status_id === 1 && (rolId == 1 || rolId == 2)"
                  title="Eliminar depósito"
                  @click="deleteDeposit(deposit.id)"
                >
                  <SvgSprite 
                    name="custom-trash" 
                    style="width: 20px; height: 20px" />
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
/* Custom styles for the table or components if needed */
</style>


