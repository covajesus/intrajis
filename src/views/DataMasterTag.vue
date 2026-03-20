<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useResponsivePagination } from '@/utils/responsivePagination';

const isLoading = ref(false);

// Composable de paginación responsive
const { totalVisible, density } = useResponsivePagination();

const isLoadingBranchOffices = ref(false);

// Definir la interfaz Tag
interface Tag {
  id: number;
  branch_office: string;
  address: string;
  region: string;
  commune: string;
  zone: string;
  segment: string;
  principal: string;
  dte_code: string;
  principal_supervisor: string;
  full_name: string;
  person_who_receives: string;
  rut_who_receives: string;
  phone_who_receives: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Etiquetas' });
const breadcrumbs = ref([
  {
    title: 'Datos Maestros',
    disabled: false,
    href: '#'
  },
  {
    title: 'Etiquetas',
    disabled: true,
    href: '#'
  }
]);

// table data
const tags = ref<Tag[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const hasSearched = ref(false);
const formData = ref({
  branch_office_id: null
});

const branch_offices = ref([]);

const getTags = async () => {
  isLoading.value = true;
  const token = localStorage.getItem('accessToken');

  try {
    const payload = {
      page: currentPage.value,
      items_per_page: itemsPerPage.value,
      branch_office_id: formData.value.branch_office_id || null
    };

    const response = await axios.post('http://127.0.0.1:8000/api/tags/', payload, {
      headers: {
        accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      }
    });
    const data = response.data.message;
    console.log(data);
    tags.value = data.data || [];
    totalItems.value = data.total || 0;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de etiquetas:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const searchForm = async () => {
  currentPage.value = 1;
  hasSearched.value = true;
  getTags();
};

const resetSearch = () => {
  formData.value.branch_office_id = null;
  currentPage.value = 1;
  hasSearched.value = false;
  tags.value = [];
  totalItems.value = 0;
};

const deleteTag = async (id: number) => {
  const confirmation = confirm('¿Está seguro que desea eliminar esta etiqueta?');
  if (!confirmation) return;

  const token = localStorage.getItem('accessToken');
  try {
    await axios.delete(`http://127.0.0.1:8000/api/tags/delete/${id}`, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });
    alertMessage.value = 'Etiqueta eliminada con éxito';
    getTags();
  } catch (error: unknown) {
    console.error('Error al eliminar la etiqueta:', error);
    alert('Error al eliminar la etiqueta');
  }
};

const generatePDF = async (branch_office_id: number) => {
  isLoading.value = true;
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/tags/generate_pdf/${branch_office_id}`, {
      headers: {
        accept: 'application/pdf',
        Authorization: `Bearer ${token}`
      },
      responseType: 'blob'
    });
    
    // Crear un enlace para descargar el archivo
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `etiqueta_${branch_office_id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    alertMessage.value = 'PDF generado con éxito';
  } catch (error: unknown) {
    console.error('Error al generar el PDF:', error);
    alert('Error al generar el PDF');
  } finally {
    isLoading.value = false;
  }
};

const getBranchOffices = async () => {
  isLoadingBranchOffices.value = true;
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    branch_offices.value = response.data.message;
  } catch (error: unknown) {
    console.error('Error al obtener las sucursales:', error);
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  } finally {
    isLoadingBranchOffices.value = false;
  }
};

// Verificar el estado al montar el componente
onMounted(() => {
  const createTagStatus = localStorage.getItem('create_tag_status');
  if (createTagStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_tag_status');
  }

  const editTagStatus = localStorage.getItem('edit_tag_status');
  if (editTagStatus === '1') {
    alertMessage.value = 'Actualizado con éxito';
    localStorage.removeItem('edit_tag_status');
  }

  getBranchOffices();
});

watch(currentPage, () => {
  if (hasSearched.value) {
    getTags();
  }
});
</script>

<template>
  <!-- ---------------------------------------------------- -->
  <!-- Table Tags -->
  <!-- ---------------------------------------------------- -->
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>

  <v-row>
    <v-col cols="12">
      <v-alert 
        v-if="!hasSearched" 
        type="info" 
        variant="tonal"
        prominent
        border="start"
      >
        <strong>Información:</strong> Debe seleccionar una sucursal para descargar la etiqueta.
      </v-alert>
    </v-col>
    
    <v-alert v-if="alertMessage" type="success">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12">
      <div v-if="isLoading || isLoadingBranchOffices" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="!isLoading && !isLoadingBranchOffices" variant="flat" rounded="lg">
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
                  :loading="isLoadingBranchOffices"
                  :disabled="isLoadingBranchOffices"
                />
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
      
      <v-card v-if="!isLoading && hasSearched" variant="outlined" elevation="0" class="bg-surface mt-8">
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
              <th class="text-start text-uppercase text-caption font-weight-bold">Dirección</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Comuna</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Región</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Responsable</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Persona que Recibe</th>
              <th class="text-center text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in tags" :key="item.id">
              <td>{{ item.branch_office }}</td>
              <td>{{ item.address }}</td>
              <td>{{ item.commune }}</td>
              <td>{{ item.region }}</td>
              <td>{{ item.full_name }}</td>
              <td>{{ item.rut_who_receives }} - {{ item.person_who_receives }} - {{ item.phone_who_receives }}</td>
              <td class="text-center">
                <v-btn
                  icon
                  variant="text"
                  size="small"
                  @click="generatePDF(item.id)"
                  color="success"
                  title="Generar PDF de etiquetas"
                >
                  <SvgSprite name="custom-document-2" style="width: 20px; height: 20px;" />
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
          class="mt-4"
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
