<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter(); // Inicializa el router

// Configuración responsive
const { totalVisible, density } = useResponsivePagination();

const isLoading = ref(false);

// Definir la interfaz Contract
interface Honorary {
  id: number;
  replacement_employee_rut: string;
  replacement_employee_full_name: string;
  requested_by: string;
  honorary_reason: string;
  status_id: number;
  period: string;
  added_date: string;
}

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Honorarios' });
const breadcrumbs = ref([
  {
    title: 'Recursos Humanos',
    disabled: false,
    href: '#'
  },
  {
    title: 'Honorarios',
    disabled: true,
    href: '#'
  }
]);

const honoraries = ref<Honorary[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const branch_offices = ref([]);
const years = ref<number[]>([]);
const rol_id = ref<number | null>(Number(localStorage.getItem('rolId')) || null);
const formData = ref({
  rut: '' as string,
  branch_office_id: null as number | null,
  period: '' as string | null,
  honorary_open_period: null as string | null,
  honorary_close_period: null as string | null
});

const generateYears = () => {
  for (let year = 2010; year <= 2040; year++) {
    years.value.push(year);
  }
};

const createHonorary = () => {
  router.push('/honorary/create');
};

const getHonoraries = async () => {
  isLoading.value = true;

  try {
    const dataToSend = { 
      page: currentPage.value
    };

    const token = localStorage.getItem('accessToken');

    const response = await axios.post('http://127.0.0.1:8000/api/honoraries/', dataToSend, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const data = response.data.message;
    console.log(data);
    honoraries.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de honorarios:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const getSettings = async () => {
  try {
    const token = localStorage.getItem('accessToken');
    const response = await axios.get(`http://127.0.0.1:8000/api/settings/edit/1`, {headers: { accept: 'application/json', Authorization: `Bearer ${token}`}});

    const message = typeof response.data.message === 'string'
                    ? JSON.parse(response.data.message)
                    : response.data.message;

    formData.value = Object.assign({}, formData.value, {
      honorary_open_period: message.setting_data.honorary_open_period,
      honorary_close_period: message.setting_data.honorary_close_period
    });

  } catch (error) {
    console.error('Error al obtener las patentes:', error);
  }
};

const searchForm = async () => {
  const token = localStorage.getItem('accessToken');
  isLoading.value = true;

  try {
    // Crear el objeto de datos a enviar
    const payload = {
      page: currentPage.value,
      branch_office_id: formData.value.branch_office_id,
      rut: formData.value.rut,
      period: formData.value.period
    };

    // Realizar la solicitud
    const response = await axios.post('http://127.0.0.1:8000/api/honoraries/', payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    // Asignar los datos de la respuesta a las variables correspondientes
    const data = response.data.message;
    honoraries.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    // Manejo de errores
    console.error('Error al buscar la patente:', error);
  } finally {
    isLoading.value = false;
  }
};

const deleteHonorary = async (id: number) => {
  const confirmation = confirm('¿Desea borrar el registro?');
  const token = localStorage.getItem('accessToken');
  if (!confirmation) return; // Salir si el usuario cancela

  try {
    const response = await axios.delete('http://127.0.0.1:8000/api/honoraries/delete/' + id, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const data = response.data.message;

    honoraries.value = [];
    await getHonoraries();
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de honorarios:', error);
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

const formatDate = (date: string): string => {
  if (!date) return '';

  const dateObj = new Date(date);

  if (isNaN(dateObj.getTime())) return '';

  const day = String(dateObj.getDate()).padStart(2, '0'); // Agrega un 0 al día si es un solo dígito
  const month = String(dateObj.getMonth() + 1).padStart(2, '0'); // Agrega un 0 al mes si es un solo dígito
  const year = dateObj.getFullYear(); // Obtiene el año

  return `${day}-${month}-${year}`; // Devuelve el formato DD-MM-YYYY
};

const formatPeriod = (period: string): string => {
  if (!period) return 'N/A';
  
  // Si el periodo viene en formato YYYY-MM, lo convertimos a MM-YYYY
  const parts = period.split('-');
  if (parts.length === 2) {
    return `${parts[1]}-${parts[0]}`; // MM-YYYY
  }
  
  return period;
};

onMounted(() => {
  const createHonoraryStatus = localStorage.getItem('create_honorary_status');
  if (createHonoraryStatus === '1') {
    alertMessage.value = 'Solicitado con éxito';
    localStorage.removeItem('create_honorary_status');
  }

  const acceptHonoraryStatus = localStorage.getItem('accept_honorary_status');
  if (acceptHonoraryStatus === '1') {
    alertMessage.value = 'Aceptado con éxito';
    localStorage.removeItem('accept_honorary_status');
  }

  const imputeHonoraryStatus = localStorage.getItem('impute_honorary_status');
  if (imputeHonoraryStatus === '1') {
    alertMessage.value = 'Honorario imputado con éxito';
    localStorage.removeItem('impute_honorary_status');
  }

  getHonoraries();
  getBranchOffices();
  generateYears();
  getSettings();
});

const reviewHonorary = (id: number) => {
  router.push(`/honorary/review/${id}`);
};

const imputeHonorary = (id: number) => {
  router.push(`/honorary/impute/${id}`);
};

watch(currentPage, () => {
  getHonoraries();
});

const refreshForm = async () => { 
  formData.value = {
    rut: '',
    branch_office_id: null,
    period: '',
    honorary_open_period: formData.value.honorary_open_period,
    honorary_close_period: formData.value.honorary_close_period
  };

  getHonoraries();
};

const isHonoraryPeriodOpen = computed(() => {
  const today = new Date()
  const open = new Date(formData.value.honorary_open_period)
  const close = new Date(formData.value.honorary_close_period)
  return today >= open && today <= close
})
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
    <v-alert v-if="!isHonoraryPeriodOpen && alertMessage == ''" type="warning">
      El periodo de honorarios no está abierto. Por favor, verifica la fecha de apertura y cierre.
    </v-alert>
    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card variant="outlined" rounded="lg" v-if="isLoading == false">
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
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Periodo</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Periodo"
                  variant="outlined"
                  density="comfortable"
                  aria-label="period"
                  type="month"
                  hide-details
                  v-model="formData.period"
                >
                </v-text-field>
              </v-col>


            <v-col cols="12" class="text-end">
              <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="searchForm">
                <SvgSprite name="custom-search" style="width: 16px; height: 16px; margin-right: 8px;" />
                Buscar
              </v-btn>
              <v-btn color="warning" rounded="md" variant="flat" class="me-4" @click="refreshForm">
                <SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />
                Refrescar
              </v-btn>
            </v-col>
          </v-row>
        </v-card-text>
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
          <template v-slot:append v-if="isHonoraryPeriodOpen">
            <v-btn @click="createHonorary" variant="flat" color="primary" size="small" rounded="md">
              <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
              Agregar
            </v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>

        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">RUT</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Asignado</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Solicitado</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Razón</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Período</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Estatus</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="honorary in honoraries" :key="honorary.id">
              <td v-if="honorary.replacement_employee_rut != '' && honorary.replacement_employee_rut != null">
                {{ honorary.replacement_employee_rut }}
              </td>
              <td v-if="honorary.replacement_employee_rut == '' || honorary.replacement_employee_rut == null">N/A</td>
              <td>{{ honorary.replacement_employee_full_name }}</td>
              <td>{{ honorary.requested_by }}</td>
              <td>{{ honorary.honorary_reason }}</td>
              <td>{{ formatPeriod(honorary.period) }}</td>
              <td>
                <v-chip
                  color="secondary"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="honorary.status_id === 14"
                  size="small"
                  style="font-size: 10px !important"
                >
                  Solicitado
                </v-chip>
                <v-chip
                  color="success"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="honorary.status_id === 2"
                  size="small"
                  style="font-size: 10px !important"
                >
                  Aceptado
                </v-chip>
                <v-chip
                  color="warning"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="honorary.status_id === 15"
                  size="small"
                  style="font-size: 10px !important"
                >
                  Imputado
                </v-chip>
              </td>
              <td>{{ formatDate(honorary.added_date) }}</td>
              <td>
                <v-btn
                  v-if="honorary.status_id === 14 || honorary.status_id === 15"
                  color="primary"
                  aria-label="button"
                  variant="flat"
                  icon
                  rounded="md"
                  class="mx-2"
                  title="Revisar honorario"
                  @click="reviewHonorary(honorary.id)"
                >
                  <SvgSprite name="custom-search" style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn
                  v-if="honorary.status_id === 2 && (rol_id == 1 || rol_id == 2)"
                  color="warning"
                  aria-label="button"
                  variant="flat"
                  icon
                  rounded="md"
                  class="mx-2"
                  title="Imputar honorario"
                  @click="imputeHonorary(honorary.id)"
                >
                  <SvgSprite name="custom-search" style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn
                  v-if="honorary.status_id === 14"
                  color="error"
                  aria-label="button"
                  variant="flat"
                  icon
                  rounded="md"
                  class="mx-2"
                  title="Eliminar honorario"
                  @click="deleteHonorary(honorary.id)"
                >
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
          :total-visible="totalVisible"
          :density="density"
          @input="getHonoraries"
        />
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  margin-top: 100px;
}
</style>

