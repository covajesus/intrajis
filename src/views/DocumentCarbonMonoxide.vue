<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter();
const { totalVisible, density } = useResponsivePagination();

interface Folio {
    id: number;
    branch_office_id: number;
    measure_value: string;
    added_date: string;
    branch_office: string;
}

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Mónoxido de Carbono' });
const breadcrumbs = ref([
  {
    title: 'Documentos',
    disabled: false,
    href: '#'
  },
  {
    title: 'Mónoxido de Carbono',
    disabled: true,
    href: '#'
  }
]);

const carbon_monoxides = ref<Folio[]>([]);
const selectedIds = ref<number[]>([]);
const selectAll = ref(false);
const currentPage = ref(1);
const totalItems = ref(0);
const totalAvailableReceipts = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const branch_offices = ref([]);

const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);

const createCarbonMonoxide = () => {
  router.push('/carbon_monoxide/create');
};

const dialog = ref(false);
const email = ref("");
const formData = ref({
  branch_office_id: null as number | null,
  since_date: '' as string,
  until_date: '' as string
});

const sendReport = async () => {
  if (selectedIds.value.length === 0) {
    alert("Debes seleccionar al menos una medición.");
    return;
  }

  if (!email.value || !/\S+@\S+\.\S+/.test(email.value)) {
    alert("Ingresa un correo electrónico válido.");
    return;
  }

  const selectedCarbonMonoxides = selectedIds.value.map((id: number) => ({ id }));

  const data = {
    selected_carbon_monoxides: selectedCarbonMonoxides,
    email: email.value, // Agregamos el email al payload
  };

  try {
    const response = await axios.post(
      "http://127.0.0.1:8000/api/carbon_monoxides/send_report",
      data,
      {
        headers: { "Content-Type": "application/json" },
      }
    );

    alertMessage.value = "Informe enviado con éxito.";
    selectedIds.value = [];
    selectAll.value = false;
    dialog.value = false;
    email.value = "";
  } catch (error) {
    console.error("Error al enviar el reporte:", error);
    alert("Error al enviar el reporte.");
  }
};

const handleSelectAll = (): void => {
  if (selectAll.value) {
    selectedIds.value = carbon_monoxides.value.map((carbon_monoxide) => carbon_monoxide.id);
  } else {
    selectedIds.value = [];
  }
};

const getCarbonMonoxides = async () => {
  isLoading.value = true;
  try {
    const dataToSend = { page: currentPage.value };

    const response = await axios.post(
      'http://127.0.0.1:8000/api/carbon_monoxides/',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    const data = response.data.message;
    carbon_monoxides.value = data.data;
    totalItems.value = data.total_items;
    totalAvailableReceipts.value = data.total_available_receipts;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de folios:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const downloadCarbonMonoxide = async (id: number) => {
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/carbon_monoxides/download/${id}`, {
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

const handleRowSelection = (id: number): void => {
  if (selectedIds.value.includes(id)) {
    selectedIds.value = selectedIds.value.filter((selectedId) => selectedId !== id);
  } else {
    selectedIds.value.push(id);
  }

  // Verificar si todos los checkboxes están seleccionados
  selectAll.value = selectedIds.value.length === carbon_monoxides.value.length;
};

const deleteCarbonMonoxide = async (id: number) => {
  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return; // Salir si el usuario cancela

  try {
    const response = await axios.delete('http://127.0.0.1:8000/api/carbon_monoxides/delete/' + id, {
      headers: {
        accept: 'application/json'
      }
    });

    const data = response.data.message;

    if (data === 'success') {
      alertMessage.value = 'Valor del mónoxido de carbono eliminado con éxito';
      // Forzar reactividad
      carbon_monoxides.value = []; // Limpia el array primero
      await getCarbonMonoxides(); // Obtón los contratos nuevamente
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

const getBranchOffices = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/get_all_basement/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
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

const refreshForm = async () => { 
  isRefreshing.value = true;
  isLoading.value = true;
  formData.value = {
    branch_office_id: null,
    since_date: '',
    until_date: ''
  };
  searchActive.value = false;
  currentPage.value = 1;
  await getCarbonMonoxides();
  isRefreshing.value = false;
  isLoading.value = false;
};

const searchForm = async () => {
  isSearching.value = true;
  isLoading.value = true;
  searchActive.value = true;
  try {
    const token = localStorage.getItem('accessToken');
    const payload = {
      page: currentPage.value,
      branch_office_id: formData.value.branch_office_id,
      since_date: formData.value.since_date,
      until_date: formData.value.until_date
    };

    const response = await axios.post('http://127.0.0.1:8000/api/carbon_monoxides/', payload, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = response.data.message;
    carbon_monoxides.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    console.error('Error al buscar la patente:', error);
  } finally {
    isSearching.value = false;
    isLoading.value = false;
  }
};

onMounted(() => {
  getCarbonMonoxides();
  getBranchOffices();
});

watch(currentPage, async () => {
  isLoading.value = true;
  if (
    searchActive.value &&
    (formData.value.branch_office_id || formData.value.since_date || formData.value.until_date)
  ) {
    await searchForm();
  } else {
    await getCarbonMonoxides();
  }
  isLoading.value = false;
});

watch(selectedIds, (newSelectedIds) => {
  // Sincronizar selectAll cuando cambie selectedIds
  selectAll.value = newSelectedIds.length === carbon_monoxides.value.length;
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
      <template v-else>
        <v-card variant="flat" rounded="lg">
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
                <v-col cols="12" lg="4">
                  <v-label class="mb-2">Desde</v-label>
                  <v-text-field
                    v-model="formData.since_date"
                    type="date"
                  />
                </v-col>
                <v-col cols="12" lg="4">
                  <v-label class="mb-2">Hasta</v-label>
                  <v-text-field
                    v-model="formData.until_date"
                    type="date"
                  />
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
        <v-card variant="outlined" elevation="1" class="bg-surface mt-8">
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
              <v-btn @click="createCarbonMonoxide" variant="flat" color="primary" size="small" rounded="md">
                <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
                Agregar
              </v-btn>
              <v-btn @click="dialog = true" variant="flat" color="success" size="small" class="ml-2" rounded="md">Enviar Reporte</v-btn>
            </template>
          </v-toolbar>
          <v-divider></v-divider>
          <v-table class="bordered-table rounded-0" hover>
            <thead class="bg-containerBg">
              <tr>
                <th class="text-start text-uppercase text-caption font-weight-bold">
                  <input
                    v-model="selectAll"
                    @change="handleSelectAll"
                    type="checkbox"
                    aria-label="select-all"
                    />
                </th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Id</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Valor</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
                <th class="text-start text-uppercase text-caption font-weight-bold"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="carbon_monoxide in carbon_monoxides" :key="carbon_monoxide.id">
                <td>
                  <input
                    type="checkbox"
                    :checked="selectedIds.includes(carbon_monoxide.id)"
                    @change="handleRowSelection(carbon_monoxide.id)"
                    aria-label="select-row"
                  />
                </td>
                <td>{{ carbon_monoxide.id }}</td>
                <td>
                  {{ carbon_monoxide.branch_office }}
                </td>
                <td>
                  {{ carbon_monoxide.measure_value }}
                </td>
                <td>
                  {{ carbon_monoxide.added_date }}
                </td>
                <td>

                  <v-btn color="success" aria-label="button" variant="flat" icon rounded="md" class="mx-2" @click="downloadCarbonMonoxide(carbon_monoxide.id)">
                    <SvgSprite name="custom-download-outline" style="width: 20px; height: 20px" />
                  </v-btn>

                  <v-btn color="error" aria-label="button" variant="flat" icon rounded="md" class="mx-2" @click="deleteCarbonMonoxide(carbon_monoxide.id)">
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
          />

        </v-card>
      </template>
    </v-col>
  </v-row>
  <v-dialog v-model="dialog" max-width="400">
    <v-card>
      <v-card-title class="text-h6 dialog-header">Enviar Reporte</v-card-title>
      <v-card-text>
        <v-text-field
            color="primary"
            single-line
            label="Correo"
            density="comfortable"
            aria-label="email"
            variant="outlined"
            type="text"
            hide-details
            v-model="email"
          >
        </v-text-field>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn @click="sendReport" variant="flat" color="primary" class="me-4" rounded="md">Enviar</v-btn>
        <v-btn @click="dialog = false" variant="flat" color="error" class="me-4" rounded="md">Cancelar</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.dialog-header {
  background-color: #0A2787; /* Azul de Vuetify */
  color: white;
  padding: 16px;
  border-top-left-radius: 4px;
  border-top-right-radius: 4px;
}
</style>


