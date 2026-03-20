<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter(); // Inicializa el router
const route = useRoute(); // Para leer query parameters

// Configuración responsive
const { totalVisible, density } = useResponsivePagination();

// Definir la interfaz Contract
interface Capitulation {
    id: number;
    branch_office: string;
    full_name: string;
    capitulation_type_id: number;
    expense_type_id: number;
    amount: number;
    status_id: number;
    expense_type: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiTableCard from '@/components/shared/UiTableCard.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

// theme breadcrumb
const page = ref({ title: 'Rendiciones' });
const breadcrumbs = ref([
  {
    title: 'Documentos',
    disabled: false,
    href: '#'
  },
  {
    title: 'Rendiciones',
    disabled: true,
    href: '#'
  }
]);

const capitulations = ref<Capitulation[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const branch_offices = ref([]);
const statuses = ref([
  { id: 1, status: 'No Revisado' },
  { id: 2, status: 'Aceptado' },
  { id: 3, status: 'Rechazada' },
  { id: 13, status: 'Pagada' },
  { id: 5, status: 'Imputada Pagada' }
]);

// Formulario de búsqueda
const formData = ref({
  branch_office_id: null as number | null,
  status_id: null as number | null
});

const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);
const isRestoring = ref(false); // Variable para controlar la restauración
const rol_id = ref<number | null>(Number(localStorage.getItem('rolId')) || null);

const createCapitulation = () => {
  router.push('/capitulation/create'); // Redirigir a la página de creación de contratos
};

const massiveImpute = () => {
  router.push('/capitulation/massive_impute');
};

const rejectCapitulation = async (id: number) => {
  const confirmReject = window.confirm('¿Desea rechazar la rendición?');
  if (!confirmReject) {
    return;
  }

  isLoading.value = true;
  alertMessage.value = '';

  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.delete(
      'http://127.0.0.1:8000/api/capitulations/delete/' + id,
      {
        headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
      }
    );
    const data = response.data.message;
    if (data === 'success') {
      alertMessage.value = 'Rendición rechazada con éxito';
      await getCapitulations();
    } else {
      alertMessage.value = 'Error al rechazar la rendición';
    }
  } catch (error: any) {
    console.error('Error al rechazar la rendición:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  } finally {
    isLoading.value = false;
  }
};

const getCapitulations = async (filters = {}, page?: number | null) => {
  isLoading.value = true;
  try {
    const accessToken = localStorage.getItem('accessToken');
    const pageToUse = page || currentPage.value;
    const dataToSend = { 
      page: pageToUse,
      ...filters
    };

    const response = await axios.post('http://127.0.0.1:8000/api/capitulations/', dataToSend, {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });

    const data = response.data.message;
    console.log(data);
    capitulations.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
    
    // Si se pasó una página específica, actualizar currentPage
    if (page) {
      currentPage.value = page;
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de rendiciones:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const searchForm = async (pageToUse?: number) => {
  isSearching.value = true;
  isLoading.value = true;
  searchActive.value = true;
  try {
    const accessToken = localStorage.getItem('accessToken');
    const page = pageToUse || currentPage.value;
    // Crear el objeto de datos a enviar
    const payload = {
      page: page,
      branch_office_id: formData.value.branch_office_id || null,
      status_id: formData.value.status_id || null,
    };

    // Realizar la solicitud
    const response = await axios.post('http://127.0.0.1:8000/api/capitulations/search', payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      },
    });

    // Asignar los datos de la respuesta a las variables correspondientes
    const data = response.data.message;
    capitulations.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
    
    // Actualizar currentPage si se pasó una página específica
    if (pageToUse) {
      currentPage.value = pageToUse;
    }
  } catch (error) {
    // Manejo de errores
    console.error('Error al buscar las rendiciones:', error);
  } finally {
    isSearching.value = false;
    isLoading.value = false;
  }
};

const refreshForm = async () => {
  isRefreshing.value = true;
  isLoading.value = true;
  formData.value.branch_office_id = null;
  formData.value.status_id = null;
  searchActive.value = false;
  currentPage.value = 1;
  await getCapitulations();
  isRefreshing.value = false;
  isLoading.value = false;
};

const deleteCapitulation = async (id: number) => {
  const confirmDelete = window.confirm('¿Desea eliminar la rendición?');
  if (!confirmDelete) {
    return;
  }

  isLoading.value = true;
  alertMessage.value = '';

  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.delete(
      'http://127.0.0.1:8000/api/capitulations/delete/' + id,
      {
        headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
      }
    );
    const data = response.data.message;
    if (data === 'success') {
      alertMessage.value = 'Rendición eliminada con éxito';
      await getCapitulations();
    } else {
      alertMessage.value = 'Error al eliminar la rendición';
    }
  } catch (error: any) {
    console.error('Error al eliminar la rendición:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  } finally {
    isLoading.value = false;
  }
};

const editCapitulation = (id: number) => {
  // Guardar la página actual en localStorage
  console.log('Guardando página desde editCapitulation:', currentPage.value);
  localStorage.setItem('capitulation_return_page', currentPage.value.toString());
  console.log('Página guardada en localStorage:', localStorage.getItem('capitulation_return_page'));
  router.push(`/capitulation/review/${id}`);
};

const reviewCapitulation = (id: number) => {
  // Guardar la página actual en localStorage
  console.log('Guardando página:', currentPage.value);
  localStorage.setItem('capitulation_return_page', currentPage.value.toString());
  console.log('Página guardada en localStorage:', localStorage.getItem('capitulation_return_page'));
  router.push(`/capitulation/review/${id}`);
};

const imputeCapitulation = (id: number) => {
  // Guardar los filtros actuales antes de navegar
  const filtersToSave = {
    branch_office_id: formData.value.branch_office_id,
    status_id: formData.value.status_id,
    searchActive: searchActive.value,
    currentPage: currentPage.value
  };
  localStorage.setItem('capitulation_filters', JSON.stringify(filtersToSave));
  router.push(`/capitulation/impute/${id}`);
};

const resumeCapitulation = (id: number) => {
  router.push(`/capitulation/resume/${id}`);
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

// Función para formatear números con puntos de miles
const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

onMounted(async () => {
  const createCapitulationStatus = localStorage.getItem('create_capitulation_status');
  if (createCapitulationStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_capitulation_status');
  }

  const acceptrejectCapitulationStatus = localStorage.getItem('accept_reject_capitulation_status');
  if (acceptrejectCapitulationStatus === '1') {
    alertMessage.value = 'Estatus actualizado con éxito';
    localStorage.removeItem('accept_reject_capitulation_status');
  }

  const updateCapitulationStatus = localStorage.getItem('update_capitulation_status');
  if (updateCapitulationStatus === '1') {
    alertMessage.value = 'Actualizado con éxito';
    localStorage.removeItem('update_capitulation_status');
  }

  const imputeCapitulationStatus = localStorage.getItem('impute_capitulation_status');
  if (imputeCapitulationStatus === '1') {
    alertMessage.value = 'Imputación realizada con éxito';
    localStorage.removeItem('impute_capitulation_status');
  }

  await getBranchOffices();

  // Verificar si hay filtros guardados en localStorage (después de imputación)
  const savedFilters = localStorage.getItem('capitulation_filters');
  if (savedFilters) {
    try {
      const filters = JSON.parse(savedFilters);
      // Restaurar los filtros
      formData.value.branch_office_id = filters.branch_office_id;
      formData.value.status_id = filters.status_id;
      searchActive.value = filters.searchActive || false;
      const pageToRestore = filters.currentPage || 1;
      currentPage.value = pageToRestore;
      
      // Aplicar los filtros guardados
      isRestoring.value = true;
      if (searchActive.value && (formData.value.branch_office_id || formData.value.status_id)) {
        await searchForm(pageToRestore);
      } else {
        await getCapitulations({}, pageToRestore);
      }
      isRestoring.value = false;
      
      // Limpiar los filtros guardados después de usarlos
      localStorage.removeItem('capitulation_filters');
    } catch (error) {
      console.error('Error al restaurar los filtros:', error);
      // Si hay error, cargar normalmente
      await getCapitulations();
    }
  } else {
    // Verificar si hay una página guardada en localStorage (para compatibilidad con código anterior)
    const savedPage = localStorage.getItem('capitulation_return_page');
    if (savedPage) {
      isRestoring.value = true;
      localStorage.removeItem('capitulation_return_page');
      currentPage.value = parseInt(savedPage);
      await getCapitulations({}, parseInt(savedPage));
      isRestoring.value = false;
    } else {
      // Primera carga normal
      await getCapitulations();
    }
  }
});

watch(currentPage, async () => {
  // No ejecutar el watch durante la restauración del estado
  if (isRestoring.value) {
    console.log('Watch bloqueado durante restauración');
    return;
  }
  
  console.log('Watch ejecutándose para página:', currentPage.value);
  isLoading.value = true;
  if (
    searchActive.value &&
    (formData.value.branch_office_id || formData.value.status_id)
  ) {
    await searchForm();
  } else {
    await getCapitulations();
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
    
    <!-- Formulario de búsqueda -->
    <v-col cols="12">
      <v-card variant="outlined" elevation="1" class="bg-surface">
        <v-card-text>
          <v-row>
            <v-col cols="12" md="4">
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
                clearable
              >
              </v-select>
            </v-col>
            <v-col cols="12" md="4">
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
                clearable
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
    </v-col>
    
    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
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
            <v-btn @click="createCapitulation" variant="flat" color="primary" size="small" rounded="md" class="me-2">
              <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
              Agregar
            </v-btn>
            <v-btn @click="massiveImpute" variant="flat" color="secondary" size="small" rounded="md" v-if="rol_id == 1 || rol_id == 2">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Imputar masivo
            </v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Id</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Colaborador</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Tipo Gasto</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Monto</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Estatus</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha de Documento</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="capitulation in capitulations" :key="capitulation.id">
              <td>{{ capitulation.id }}</td>
              <td>{{ capitulation.branch_office }}</td>
              <td>{{ capitulation.full_name }}</td>
              <td>{{ capitulation.expense_type }}</td>
              <td>$. {{ formatNumber(capitulation.amount) }}</td>
              <td>
                <v-chip
                  color="primary"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="capitulation.status_id == 1"
                  size="small"
                  style="font-size: 10px !important"
                >
                  No Revisado
                </v-chip>
                <v-chip
                  color="success"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="capitulation.status_id == 2"
                  size="small"
                  style="font-size: 10px !important"
                >
                  Aceptada
                </v-chip>
                <v-chip
                  color="error"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="capitulation.status_id == 3"
                  size="small"
                  style="font-size: 10px !important"
                >
                  Rechazada
                </v-chip>
                <v-chip
                  color="secondary"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="capitulation.status_id == 13"
                  size="small"
                  style="font-size: 10px !important"
                >
                  Pagada
                </v-chip>
                <v-chip
                  color="warning"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="capitulation.status_id == 5"
                  size="small"
                  style="font-size: 10px !important"
                >
                  Imputada Pagada
                </v-chip>
              </td>
              <td>{{ capitulation.document_date }}</td>
              <td>
                <v-btn v-if="capitulation.status_id == 1" color="warning" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Editar rendición" @click="editCapitulation(capitulation.id)">
                  <SvgSprite name="custom-search" style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn v-if="capitulation.status_id == 13" color="info" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Imputar rendición" @click="imputeCapitulation(capitulation.id)">
                  <SvgSprite name="custom-search" style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn v-if="capitulation.status_id == 3" color="info" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Revisar rendición" @click="reviewCapitulation(capitulation.id)">
                  <SvgSprite name="custom-search" style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn v-if="capitulation.status_id == 5" color="secondary" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Revisar rendición" @click="resumeCapitulation(capitulation.id)">
                  <SvgSprite name="custom-search" style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn 
                  color="error" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2"
                  v-if="capitulation.status_id === 3"
                  title="Eliminar rendición"
                  @click="deleteCapitulation(capitulation.id)"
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
