<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const router = useRouter();

const userRut = localStorage.getItem('userRut');
const userRole = parseInt(localStorage.getItem('rolId') || '0', 10);
const allowedRuts = ['27141399-8', '22222222-2', '10033721-5'];

const forceLogout = () => {
  localStorage.clear();
  router.push('/auth/login1');
};

const canAccessMaintenance = () => {
  // El rol 8 siempre tiene acceso sin verificar RUT
  if (userRole === 8) return true;
  if (!userRut) return false;
  return allowedRuts.includes(userRut);
};

const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);
const isDownloading = ref<number | null>(null); // ID de la mantención que se está descargando

interface PreventiveMaintenance {
  id: number;
  branch_office: string;
  address: string;
  maintenance_date: string;
  technician_name: string;
  manager_name: string;
  created_at: string;
}

const page = ref({ title: 'Mantenciones Preventivas' });
const breadcrumbs = ref([
  { title: 'Formularios', disabled: false, href: '#' },
  { title: 'Mantenciones', disabled: true, href: '#' }
]);

const preventiveMaintenances = ref<PreventiveMaintenance[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const branch_offices = ref([]);

const formData = ref({
  branch_office_id: null as number | null
});

const getPreventiveMaintenances = async () => {
  isLoading.value = true;
  const token = localStorage.getItem('accessToken');

  try {
    const payload = {
      page: currentPage.value,
      branch_office_id: formData.value.branch_office_id || null
    };

    const response = await axios.post('http://127.0.0.1:8000/api/preventive_maintenances/', payload, {
      headers: {
        accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const data = response.data.message;
    preventiveMaintenances.value = data.data || [];
    totalItems.value = data.total_items || 0;
    itemsPerPage.value = data.items_per_page || 10;
  } catch (error: any) {
    console.error('Error al obtener las mantenciones preventivas:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      alertMessage.value = 'Error al obtener las mantenciones preventivas';
    }
  } finally {
    isLoading.value = false;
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
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const searchForm = async () => {
  isSearching.value = true;
  isLoading.value = true;
  searchActive.value = true;
  currentPage.value = 1;
  await getPreventiveMaintenances();
  isSearching.value = false;
  isLoading.value = false;
};

const refreshForm = async () => {
  isRefreshing.value = true;
  isLoading.value = true;
  searchActive.value = false;
  formData.value.branch_office_id = null;
  currentPage.value = 1;
  await getPreventiveMaintenances();
  isRefreshing.value = false;
  isLoading.value = false;
};

const createPreventiveMaintenance = () => {
  router.push('/maintenance/preventive/create');
};

const formatDate = (dateString: string) => {
  if (!dateString) return '-';
  const date = new Date(dateString);
  return date.toLocaleDateString('es-CL');
};

const downloadPreventiveMaintenance = async (id: number) => {
  isDownloading.value = id;
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get(
      `http://127.0.0.1:8000/api/preventive_maintenances/${id}/download_pdf`,
      {
        headers: {
          accept: 'application/pdf',
          Authorization: `Bearer ${token}`
        },
        responseType: 'blob'
      }
    );

    // Obtener el nombre del archivo del header Content-Disposition si está disponible
    let filename = `mantencion_preventiva_${id}.pdf`;
    const contentDisposition = response.headers['content-disposition'];
    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="?(.+)"?/i);
      if (filenameMatch) {
        filename = filenameMatch[1];
      }
    }

    // Crear un enlace temporal para descargar el archivo
    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error: any) {
    console.error('Error al descargar la mantención preventiva:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      alertMessage.value = error.response?.data?.detail || 'Error al descargar la mantención preventiva';
    }
  } finally {
    isDownloading.value = null;
  }
};

const deletePreventiveMaintenance = async (id: number) => {
  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return;

  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.delete(
      `http://127.0.0.1:8000/api/preventive_maintenances/${id}`,
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${token}`
        }
      }
    );

    // El backend devuelve un resultado, verificar si fue exitoso
    if (response.data) {
      alertMessage.value = 'Borrado registro con éxito';
      preventiveMaintenances.value = [];
      await getPreventiveMaintenances();
      
      // Limpiar el mensaje después de 3 segundos
      setTimeout(() => {
        alertMessage.value = '';
      }, 3000);
    }
  } catch (error: any) {
    console.error('Error al eliminar la mantención preventiva:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      alertMessage.value = error.response?.data?.detail || 'Error al eliminar la mantención preventiva';
    }
  }
};

onMounted(() => {
  if (!canAccessMaintenance()) {
    forceLogout();
    return;
  }
  
  // Verificar si hay un mensaje de éxito almacenado
  const createMaintenanceStatus = localStorage.getItem('create_preventive_maintenance_status');
  if (createMaintenanceStatus === '1') {
    alertMessage.value = 'Mantención preventiva creada con éxito';
    localStorage.removeItem('create_preventive_maintenance_status');
    // Limpiar el mensaje después de 5 segundos
    setTimeout(() => {
      alertMessage.value = '';
    }, 5000);
  }
  
  getBranchOffices();
  getPreventiveMaintenances();
});

watch(currentPage, async () => {
  isLoading.value = true;
  await getPreventiveMaintenances();
  isLoading.value = false;
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />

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
                  
                  <v-btn color="warning" rounded="md" variant="flat" class="me-4" @click="refreshForm">
                    <SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />
                    Refrescar
                  </v-btn>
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
              <v-btn @click="createPreventiveMaintenance" variant="flat" color="primary" size="small" rounded="md">
                <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
                Agregar
              </v-btn>
            </template>
          </v-toolbar>
          <v-divider></v-divider>

          <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">ID</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Dirección</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha Mantención</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Técnico</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Encargado</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha Creación</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="preventiveMaintenances.length === 0">
              <td colspan="8" class="text-center py-8 text-medium-emphasis">
                No se encontraron mantenciones preventivas
              </td>
            </tr>
            <tr v-for="maintenance in preventiveMaintenances" :key="maintenance.id">
              <td>{{ maintenance.id }}</td>
              <td>{{ maintenance.branch_office }}</td>
              <td>{{ maintenance.address }}</td>
              <td>{{ formatDate(maintenance.maintenance_date) }}</td>
              <td>{{ maintenance.technician_name }}</td>
              <td>{{ maintenance.manager_name }}</td>
              <td>{{ formatDate(maintenance.created_at) }}</td>
              <td>
                <v-btn
                  color="success"
                  aria-label="button"
                  variant="flat"
                  icon
                  rounded="md"
                  class="mx-2"
                  @click="downloadPreventiveMaintenance(maintenance.id)"
                  :loading="isDownloading === maintenance.id"
                  :disabled="isDownloading !== null"
                >
                  <SvgSprite v-if="isDownloading !== maintenance.id" name="custom-download-outline" style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn
                  v-if="userRole !== 8"
                  color="error"
                  aria-label="button"
                  variant="flat"
                  icon
                  rounded="md"
                  class="mx-2"
                  @click="deletePreventiveMaintenance(maintenance.id)"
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
.bordered-table {
  border-collapse: collapse;
}
.bordered-table th,
.bordered-table td {
  border-bottom: 1px solid rgba(var(--v-border-color), var(--v-border-opacity));
  padding: 12px 16px;
}
.stickyHeader {
  position: sticky;
  top: 0;
  z-index: 10;
}
</style>
