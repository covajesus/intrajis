<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter(); // Inicializa el router

// Configuración de paginación responsive
const { totalVisible, density } = useResponsivePagination();

interface TributaryDocument {
  id: number;
  rut: string;
  branch_office_id: number;
  branch_office: string;
  folio: number;
  supplier: string;
  total: number;
  added_date: string;
  status_id: number;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Track Facturas Recibidas' });
const breadcrumbs = ref([
  {
    title: 'Track',
    disabled: false,
    href: '#'
  },
  {
    title: 'Recibidas',
    disabled: false,
    href: '#'
  },
  {
    title: 'Track Facturas Recibidas',
    disabled: true,
    href: '#'
  }
]);

const isSearching = ref(false);

const statuses = [
  { id: 1, status: 'No Revisada' },
  { id: 4, status: 'Imputada por Pagar' },
  { id: 5, status: 'Imputada Pagada' },
];

const truncateText = (text: string, maxLength: number): string => {
  if (text.length > maxLength) {
    return text.substring(0, maxLength) + '...';
  }
  return text;
};

const reviewTributaryDocument = (id: number) => {
  router.push('/tributary_document/review/' + id); // Redirigir a la página de creación de ivas
};

// table data
const tributary_documents = ref<TributaryDocument[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const branch_offices = ref([]);
const isLoading = ref(false);

const formData = ref({
  branch_office_id: null as number | null,
  amount: null as number | null,
  folio: null as number | null,
  rut: null as string | null,
  supplier: null as string | null,
  since: null as string | null,
  until: null as string | null,
  supervisor_id: null as number | null,
  status_id: null as number | null,
  dte_type_id: 33,
  dte_version_id: 2
});

const getTributaryDocuments = async () => {
  try {
    isLoading.value = true; // Establecer isLoading a true al iniciar la solicitud
    const dataToSend = { page: currentPage.value };
    
    const response = await axios.post(
      'http://127.0.0.1:8000/api/received_tributary_documents/',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    
    const data = response.data.message;
    console.log(data);
    tributary_documents.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de facturas recibidas:', error);
    }
  } finally {
    isLoading.value = false; // Asegurarse de que isLoading se establezca en false al finalizar
  }
};

const getReceivedTributaryDocuments = async () => {
  try {
    isLoading.value = true; // Establecer isLoading a true al iniciar la solicitud
    const response = await axios.get(
      'http://127.0.0.1:8000/api/received_tributary_documents/refresh'
    );
    
    getTributaryDocuments();
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de facturas recibidas:', error);
    }
  } finally {
    isLoading.value = false; // Asegurarse de que isLoading se establezca en false al finalizar
  }
};

const searchForm = async () => {
  try {
    isSearching.value = true; // <<< Activa modo búsqueda
    isLoading.value = true;
    const payload = {
      page: currentPage.value,
      ...formData.value,
    };
    const response = await axios.post('http://127.0.0.1:8000/api/dtes/received_tributary_documents', payload, {
      headers: {
        accept: 'application/json',
      },
    });
    const data = response.data.message;
    tributary_documents.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    console.error('Error al buscar el contrato:', error);
  } finally {
    isLoading.value = false;
  }
};

const refreshForm = async () => { 
  isLoading.value = true;
  isSearching.value = false; // <<< Desactiva modo búsqueda
  formData.value = {
    branch_office_id: null,
    amount: null,
    folio: null,
    rut: null,
    supplier: null,
    since: null,
    until: null,
    supervisor_id: null,
    status_id: null,
    dte_type_id: 33,
    dte_version_id: 2
  };
  currentPage.value = 1;
  getTributaryDocuments(); 
};

const downloadTributaryDocument = async (id: number) => {
  try {
    // Realizar la solicitud GET para descargar el archivo
    const response = await axios.get(`http://127.0.0.1:8000/api/received_tributary_documents/download/${id}`, {
      headers: {
        accept: 'application/json'
      }
    });

    console.log(response);

    // Obtener el nombre y el contenido del archivo desde la respuesta
    const { file_name, file_data } = response.data.message;

    // Convertir el contenido del archivo (base64) a un Blob
    const byteCharacters = atob(file_data); // Decodificar base64
    const byteArrays = [];

    // Convertir base64 en bytes
    for (let offset = 0; offset < byteCharacters.length; offset += 1024) {
      const slice = byteCharacters.slice(offset, offset + 1024);
      const byteNumbers = new Array(slice.length);
      for (let i = 0; i < slice.length; i++) {
        byteNumbers[i] = slice.charCodeAt(i);
      }
      byteArrays.push(new Uint8Array(byteNumbers));
    }

    // Crear un Blob con los bytes del archivo
    const blob = new Blob(byteArrays, { type: 'application/octet-stream' });

    // Crear una URL temporal para el archivo descargado
    const downloadUrl = URL.createObjectURL(blob);

    // Crear un enlace temporal para forzar la descarga
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = file_name; // Usamos el nombre original con su extensión
    document.body.appendChild(link);
    link.click();
    link.remove();

    // Limpiar la URL creada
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

const formatDate = (date: string): string => {
  if (!date) return ''; // Si no hay fecha, retorna vacío
  const parts = date.split('-'); // Separa la fecha en partes
  return `${parts[2]}-${parts[1]}-${parts[0]}`; // Devuelve el formato DD-MM-YYYY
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

const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

onMounted(() => {
  const changeTributaryDocumentStatus = localStorage.getItem('change_tributary_document_status');
  if (changeTributaryDocumentStatus === '1') {
    alertMessage.value = 'Factura recibida actualizada con éxito';
    localStorage.removeItem('change_tributary_document_status');
  }

  getTributaryDocuments();
  getBranchOffices();
});

watch(currentPage, () => {
  if (isSearching.value) {
    searchForm(); // usa los filtros
  } else {
    getTributaryDocuments(); // carga normal
  }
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
                <v-label class="mb-2">Folio</v-label>
                <v-text-field
                  v-model="formData.folio"
                  type="number"
                />
              </v-col>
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
                <v-label class="mb-2">RUT</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="RUT"
                  variant="outlined"
                  density="comfortable"
                  v-mask="['########-X']"
                  aria-label="rut"
                  type="text"
                  hide-details
                  v-model="formData.rut"
                >
                </v-text-field>
              </v-col>
              
              <v-col cols="12" lg="3">
                <v-label class="mb-2">Nombre del Cliente</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Nombre del Cliente"
                  variant="outlined"
                  density="comfortable"
                  aria-label="rut"
                  type="text"
                  hide-details
                  v-model="formData.supplier"
                >
                </v-text-field>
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
                <v-label class="mb-2">Monto</v-label>
                <v-text-field
                  v-model="formData.amount"
                  type="number"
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
                <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="searchForm"><SvgSprite name="custom-search" style="width: 16px; height: 16px; margin-right: 8px;" />Buscar </v-btn>
                <v-btn color="warning" rounded="md" variant="flat" class="me-4" @click="refreshForm"><SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />Refrescar </v-btn>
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
            <v-btn @click="getReceivedTributaryDocuments" variant="flat" color="primary" size="small" rounded="md">Obtener DTE Recibidos</v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">RUT</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Cliente</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Folio</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Monto</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Estatus</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="tributary_document in tributary_documents" :key="tributary_document.id">
              <td style="font-size:10px !important;">{{ tributary_document.rut }}</td>
              <td style="font-size:10px !important;">{{ truncateText(tributary_document.supplier, 30) }}</td>
              <td style="font-size:10px !important;" v-if="tributary_document.branch_office != null && tributary_document.branch_office != ''">{{ tributary_document.branch_office }}</td>
              <td style="font-size:10px !important;" v-if="tributary_document.branch_office == null || tributary_document.branch_office == ''">Sin sucursal</td>
              <td style="font-size:10px !important;">{{ tributary_document.folio }}</td>
              <td style="font-size:10px !important;">$. {{ formatNumber(tributary_document.total) }}</td>
              <td>
                <v-chip color="warning" variant="flat" rounded="md" label v-if="tributary_document.status_id === 1" size="small" style="font-size: 8px !important;"> No Revisada </v-chip>

                <v-chip color="error" variant="flat" rounded="md" label v-if="tributary_document.status_id === 4" size="small" style="font-size: 8px !important;"> Imputada por Pagar </v-chip>
                
                <v-chip color="success" variant="flat" rounded="md" label v-if="tributary_document.status_id === 5" size="small" style="font-size: 8px !important;"> Imputada Pagada </v-chip>
              </td>
              <td style="font-size:10px !important;">{{ formatDate(tributary_document.added_date) }}</td>
              <td>
                <v-btn 
                  color="warning" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2"
                  title="Revisar documento tributario"
                  v-if="tributary_document.status_id === 1 || tributary_document.status_id === 4"
                  @click="reviewTributaryDocument(tributary_document.id)"
                >
                  <SvgSprite 
                    name="custom-edit" 
                    style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn 
                  color="success" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md" 
                  class="mx-2" 
                  title="Descargar documento"
                  @click="downloadTributaryDocument(tributary_document.id)"
                >
                  <SvgSprite name="custom-download-outline" style="width: 20px; height: 20px" />
                </v-btn>

              </td>
            </tr>
          </tbody>
        </v-table>

        <!-- Paginación Responsive -->
        <v-pagination
            v-if="totalItems > 0"
            v-model="currentPage"
            :length="Math.ceil(totalItems / itemsPerPage)"
            :total-visible="totalVisible"
            :density="density"
            @input="getTributaryDocuments"
        />

      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>


