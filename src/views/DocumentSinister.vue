<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

interface Sinister {
  id: number;
  branch_office_id: number;
  protected_area_id: number | null;
  sinister_date: string | null;
  client_rut: string;
  client_name: string;
  client_last_name: string;
  client_phone: string;
  client_email: string;
  brand: string;
  model: string;
  year: number;
  patent: string;
  color: string;
  branch_office: string;
  support: string;
  status_id: number;
}

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Formulario de Siniestro' });
const breadcrumbs = ref([
  {
    title: 'Documentos',
    disabled: false,
    href: '#'
  },
  {
    title: 'Formulario de Siniestro',
    disabled: true,
    href: '#'
  }
]);

const dialog = ref(false);
const sinister_type_id = ref('');
const sinisters = ref<Sinister[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const totalAvailableReceipts = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const sinister_types = ref([
  { id: '', sinister_type: '- Seleccionar -' },
  { id: 1, sinister_type: 'Full (Con deducible)' },
  { id: 2, sinister_type: 'Simple (Sin deducible)' }
]);

const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);

const reviewSinister = (id: number, status_id: number, protected_area_id: number) => {
  let step_id: number;

  if (status_id === 1) {
    step_id = 1;
  } else if (status_id === 9) {
    step_id = 2;
  } else if (status_id === 10) {
    step_id = 3;
  } else if (status_id === 11) {
    step_id = 4;
  } else if (status_id === 12) {
    step_id = 5;
  } else {
    step_id = 6;
  }

  if (protected_area_id !== null) {
    router.push('/sinister/review/' + id + '/' + step_id);
  } else {
    router.push('/simple_sinister/review/' + id + '/' + step_id);
  }
  
};

const getSinisters = async () => {
  isLoading.value = true;
  try {
    const dataToSend = { page: currentPage.value };

    const response = await axios.post('http://127.0.0.1:8000/api/sinisters/', dataToSend, {
      headers: {
        accept: 'application/json'
      }
    });
    const data = response.data.message;
    sinisters.value = data.data;
    totalItems.value = data.total_items;
    totalAvailableReceipts.value = data.total_available_receipts;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de siniestros:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const searchForm = async () => {
  isSearching.value = true;
  isLoading.value = true;
  searchActive.value = true;
  try {
    // ...agrega aquí­ los filtros si los tienes...
    // Ejemplo:
    // const payload = { page: currentPage.value, ...filtros };
    // const response = await axios.post('http://127.0.0.1:8000/api/sinisters/', payload, { ... });
    // const data = response.data.message;
    // sinisters.value = data.data;
    // totalItems.value = data.total_items;
    // itemsPerPage.value = data.items_per_page;
  } catch (error) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al buscar siniestros:', error);
    }
  } finally {
    isSearching.value = false;
    isLoading.value = false;
  }
};

const refreshForm = async () => {
  isRefreshing.value = true;
  isLoading.value = true;
  // ...limpia los filtros aquí­ si tienes...
  searchActive.value = false;
  currentPage.value = 1;
  await getSinisters();
  isRefreshing.value = false;
  isLoading.value = false;
};

const downloadSinister = async (id: number) => {
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/sinisters/download/${id}`, {
      headers: {
        accept: 'application/json'
      }
    });

    const { file_name, file_data } = response.data;

    const byteCharacters = atob(file_data);
    const byteArrays = [];

    for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
      const slice = byteCharacters.slice(offset, offset + 1024);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      byteArrays.push(new Uint8Array(byteNumbers));
    }

    const blob = new Blob(byteArrays, { type: 'application/octet-stream' });

    const downloadUrl = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = file_name;
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la patente:', error);
    }
  }
};

const createSinister = () => {
  if (sinister_type_id.value !== '') {
    if (Number(sinister_type_id.value) === 1) {
      router.push('/sinister/create');
    } else {
      router.push('/simple_sinister/create');
    }
  }
};

const deleteSinister = async (id: number) => {
  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return; // Salir si el usuario cancela

  try {
    const response = await axios.delete('http://127.0.0.1:8000/api/sinisters/delete/' + id, {
      headers: {
        accept: 'application/json'
      }
    });

    const data = response.data.message;

    if (data === 'success') {
      alertMessage.value = 'Valor del mónoxido de carbono eliminado con éxito';
      // Forzar reactividad
      sinisters.value = []; // Limpia el array primero
      await getSinisters(); // Obtí©n los contratos nuevamente
    } else {
      alertMessage.value = 'Error al eliminar el valor del mónoxido de carbono';
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de patentes:', error);
    }
  }
};

onMounted(() => {
  const createSinisterStatus = localStorage.getItem('create_sinister_status');
  if (createSinisterStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_sinister_status');
  }

  const updateSinisterStatus = localStorage.getItem('update_sinister_status');
  if (updateSinisterStatus === '1') {
    alertMessage.value = 'Actualizado con éxito';
    localStorage.removeItem('update_sinister_status');
  }

  getSinisters();
});

watch(currentPage, async () => {
  isLoading.value = true;
  if (searchActive.value /* && filtros activos */) {
    await searchForm();
  } else {
    await getSinisters();
  }
  isLoading.value = false;
});
</script>

<template>
  <!-- ---------------------------------------------------- -->
  <!-- Table Taxes -->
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
            <v-btn @click="dialog = true" variant="flat" color="primary" size="small" rounded="md" class="mx-2">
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
              <th class="text-start text-uppercase text-caption font-weight-bold">RUT del Cliente</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Nombre del Cliente</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Apellido del Cliente</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Estatus</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="sinister in sinisters" :key="sinister.id">
              <td>{{ sinister.id }}</td>
              <td>
                {{ sinister.branch_office }}
              </td>
              <td>
                {{ sinister.client_rut }}
              </td>
              <td>
                {{ sinister.client_name }}
              </td>
              <td>
                {{ sinister.client_last_name }}
              </td>
              <td>
                <v-chip
                  color="primary"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="sinister.status_id === 1"
                  size="small"
                  style="font-size: 10px !important"
                >
                  No Revisado
                </v-chip>
                <v-chip
                  color="error"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="sinister.status_id === 3"
                  size="small"
                  style="font-size: 10px !important"
                >
                  Rechazado
                </v-chip>
                <v-chip
                  color="warning"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="sinister.status_id === 9"
                  size="small"
                  style="font-size: 10px !important"
                >
                  En Espera Cotizaciones
                </v-chip>
                <v-chip
                  color="secondary"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="sinister.status_id === 10"
                  size="small"
                  style="font-size: 10px !important"
                >
                  Validar Cotizaciones
                </v-chip>
                <v-chip
                  color="info"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="sinister.status_id === 11"
                  size="small"
                  style="font-size: 10px !important"
                >
                  Espera de Pago
                </v-chip>
                <v-chip
                  color="grey"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="sinister.status_id === 12"
                  size="small"
                  style="font-size: 10px !important"
                >
                  Acuerdo Renuncia Acciones
                </v-chip>
                <v-chip
                  color="success"
                  variant="flat"
                  rounded="md"
                  label
                  v-if="sinister.status_id === 13"
                  size="small"
                  style="font-size: 10px !important"
                >
                  Finalizado
                </v-chip>
              </td>
              <td>
                <v-btn
                  color="warning"
                  aria-label="button"
                  variant="flat"
                  icon
                  rounded="md"
                  class="mx-2"
                  v-if="sinister.status_id === 1 || sinister.status_id === 9 || sinister.status_id === 10 || sinister.status_id === 11 || sinister.status_id === 12"
                  @click="reviewSinister(sinister.id, sinister.status_id, sinister.protected_area_id)"
                >
                  <SvgSprite name="custom-edit" style="width: 20px; height: 20px" />
                </v-btn>

                <v-btn
                  color="warning"
                  aria-label="button"
                  variant="flat"
                  icon
                  rounded="md"
                  class="mx-2"
                  v-if="sinister.status_id === 13"
                  @click="reviewSinister(sinister.id, sinister.status_id, sinister.protected_area_id)"
                >
                  <SvgSprite name="custom-search" style="width: 20px; height: 20px" />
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
    </v-col>
  </v-row>
  <v-dialog v-model="dialog" max-width="400">
    <v-card>
      <v-card-title class="text-h6 dialog-header">Tipo de Reporte de Siniestro</v-card-title>
      <v-card-text>
        <v-select
          color="primary"
          label="Selecciona el Tipo de Reporte"
          density="comfortable"
          variant="outlined"
          hide-details
          v-model="sinister_type_id"
          :items="sinister_types"
          item-title="sinister_type"
          item-value="id"
        >
        </v-select>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn @click="createSinister" variant="flat" color="primary" class="me-4" rounded="md">Continuar</v-btn>
        <v-btn @click="dialog = false" variant="flat" color="error" class="me-4" rounded="md">Cancelar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>
