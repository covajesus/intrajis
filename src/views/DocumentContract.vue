<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router
const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);

// Definir la interfaz Contract
interface Contract {
  id: number;
  branch_office_id: number;
  branch_office: string;
  rut: string;
  start_date: string;
  end_date: string;
  renovation_date: string;
  contract_type_id: number;
  contract_type: string;
  client: string;
  address: string;
  support: string;
  added_date: string;
  updated_date: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiTableCard from '@/components/shared/UiTableCard.vue';

// theme breadcrumb
const page = ref({ title: 'Contratos' });
const breadcrumbs = ref([
  {
    title: 'Documentos',
    disabled: false,
    href: '#'
  },
  {
    title: 'Contratos',
    disabled: true,
    href: '#'
  }
]);

// table data
const contracts = ref<Contract[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const branch_offices = ref([]);

const formData = ref({
  rut: '', // RUT
  branch_office_id: null as number | null, // Sucursal
});

const createContract = () => {
  router.push('/contract/create'); // Redirigir a la página de creación de contratos
};

const getContracts = async () => {
  isLoading.value = true;
  try {
    const dataToSend = { page: currentPage.value };
    const response = await axios.post(
      'http://127.0.0.1:8000/api/contracts/',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    const data = response.data.message;
    contracts.value = data.data;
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

const searchForm = async () => {
  isSearching.value = true;
  isLoading.value = true;
  searchActive.value = true;
  try {
    const payload = {
      page: currentPage.value,
      branch_office_id: formData.value.branch_office_id || null,
      rut: formData.value.rut || null,
    };
    const response = await axios.post('http://127.0.0.1:8000/api/contracts/', payload, {
      headers: {
        accept: 'application/json',
      },
    });
    const data = response.data.message;
    contracts.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    console.error('Error al buscar el contrato:', error);
  } finally {
    isSearching.value = false;
    isLoading.value = false;
  }
};

const refreshForm = async () => {
  isRefreshing.value = true;
  isLoading.value = true;
  formData.value.rut = '';
  formData.value.branch_office_id = null;
  searchActive.value = false;
  currentPage.value = 1;
  await getContracts();
  isRefreshing.value = false;
  isLoading.value = false;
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

const downloadContract = async (id: number) => {
  try {
    isLoading.value = true; // Iniciar el loading

    // Realizar la solicitud GET para descargar el archivo
    const response = await axios.get(
      `http://127.0.0.1:8000/api/contracts/download/${id}`,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    // Obtener el nombre y el contenido del archivo desde la respuesta
    const { file_name, file_data } = response.data;

    // Convertir el contenido del archivo (base64) a un Blob
    const byteCharacters = atob(file_data);  // Decodificar base64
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
    link.download = file_name;  // Usamos el nombre original con su extensión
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
      console.error('Error al obtener el contrato:', error);
    }
  } finally {
    isLoading.value = false; // Finalizar el loading
  }
};

const deleteContract = async (id: number) => {
  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return; // Salir si el usuario cancela

  isLoading.value = true; // Iniciar el loading
  
  try {
      const response = await axios.delete(
      'http://127.0.0.1:8000/api/contracts/delete/' + id,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    const data = response.data.message;

    if (data === 'success') {
      alertMessage.value = 'Contrato eliminado con éxito';
      // Forzar reactividad
      contracts.value = []; // Limpia el array primero
      await getContracts(); // Obtón los contratos nuevamente
    } else {
      alertMessage.value = 'Error al eliminar el contrato';
    }

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de contratos:', error);
    }
  } finally {
    isLoading.value = false; // Finalizar el loading
  }
}

const editContract = (id: number) => {
  router.push(`/contract/edit/${id}`); // Redirigir a la página de edición de contratos
};

// Verificar el estado al montar el componente
onMounted(() => {
  const createContractStatus = localStorage.getItem('create_contract_status');
  if (createContractStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_contract_status'); // Limpiar el estado
  }

  const updateContractStatus = localStorage.getItem('update_contract_status');
  if (updateContractStatus === '1') {
    alertMessage.value = 'Actualizado con éxito';
    localStorage.removeItem('update_contract_status'); // Limpiar el estado
  }
  
  getContracts();
  getBranchOffices();
});

watch(currentPage, async () => {
  isLoading.value = true;
  if (
    searchActive.value &&
    (formData.value.rut || formData.value.branch_office_id)
  ) {
    await searchForm();
  } else {
    await getContracts();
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
              <v-col cols="12" lg="6">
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
              <v-col cols="12" lg="6">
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
            <v-btn @click="createContract" variant="flat" color="primary" size="small" rounded="md">
              <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
              Agregar
            </v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">RUT</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Mandante</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha de Inicio</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha de Final</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha de Renovación</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Tipo de Contrato</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="contract in contracts" :key="contract.id">
              <td>{{ contract.branch_office }}</td>
              <td>{{ contract.rut }}</td>
              <td>{{ contract.client }}</td>
              <td>{{ contract.start_date }}</td>
              <td>{{ contract.end_date }}</td>
              <td>{{ contract.renovation_date }}</td>
              <td>{{ contract.contract_type }}</td>
              <td>
                <v-btn 
                  color="warning" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2"
                  @click="editContract(contract.id)"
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
                  @click="downloadContract(contract.id)"  
                >
                  <SvgSprite 
                    name="custom-download-outline" 
                    style="width: 20px; height: 20px" />
                </v-btn>

                <v-btn 
                  color="error" 
                  aria-label="button" 
                  variant="flat" 
                  icon 
                  rounded="md"
                  class="mx-2"
                  @click="deleteContract(contract.id)"
                >
                  <SvgSprite 
                    name="custom-trash-fill" 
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
            :total-visible="7"
        />

      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>


