<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// Definir la interfaz Contract
interface Patent {
  id: number;
  branch_office: string;
  semester: string;
  year: number;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiTableCard from '@/components/shared/UiTableCard.vue';

// theme breadcrumb
const page = ref({ title: 'Patentes' });
const breadcrumbs = ref([
  {
    title: 'Documentos',
    disabled: false,
    href: '#'
  },
  {
    title: 'Patentes',
    disabled: true,
    href: '#'
  }
]);

// table data
const patents = ref<Patent[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const branch_offices = ref([]);
const years = ref<number[]>([2024, 2025, 2026]); // Almacenar los aí±os en un array
const rol_id = ref<number | null>(Number(localStorage.getItem('rolId')) || null);

const semesters = ref([
  { value: '1', text: '1° Semestre' },
  { value: '2', text: '2° Semestre' }
]); // Opciones de semestres
const formData = ref({
    branch_office_id: null as number | null, // Sucursal
    year: null as number | null, // Aí±o
    semester: null as string | null, // Semestre
});

const isLoading = ref(false);

const createPatent = () => {
  router.push('/patent/create'); // Redirigir a la página de creación de contratos
};

const getPatents = async () => {
  isLoading.value = true;
  try {
    const dataToSend = { page: currentPage.value };
    const token = localStorage.getItem('accessToken');

    const response = await axios.post('http://127.0.0.1:8000/api/patents/', dataToSend, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const data = response.data.message;
    console.log(data);
    patents.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de patentes:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const searchForm = async () => {
  isLoading.value = true;
  try {
    // Recuperar datos del usuario
    const token = localStorage.getItem('accessToken');
    const rolId = Number(localStorage.getItem('rolId')) || null;
    const rut = localStorage.getItem('rut') || null;

    // Crear el objeto de datos a enviar
    const payload = {
      page: currentPage.value,
      branch_office_id: formData.value.branch_office_id || null,
      semester: formData.value.semester || null,
      year: formData.value.year || null,
      // El backend obtiene rol_id y rut del usuario autenticado, pero si necesitas enviarlos explí­citamente, agrí©galos aquí­
      // rol_id: rolId,
      // rut: rut,
    };

    // Realizar la solicitud
    const response = await axios.post('http://127.0.0.1:8000/api/patents/', payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      },
    });

    // Asignar los datos de la respuesta a las variables correspondientes
    const data = response.data.message;
    patents.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: any) {
    // Manejo de errores
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al buscar la patente:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const downloadPatent = async (id: number) => {
  try {
    // Realizar la solicitud GET para descargar el archivo
    const response = await axios.get(`http://127.0.0.1:8000/api/patents/download/${id}`, {
      headers: {
        accept: 'application/json'
      }
    });

    // Obtener el nombre y el contenido del archivo desde la respuesta
    const { file_name, file_data } = response.data;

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

const deletePatent = async (id: number) => {
  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return; // Salir si el usuario cancela

  try {
    const response = await axios.delete('http://127.0.0.1:8000/api/patents/delete/' + id, {
      headers: {
        accept: 'application/json'
      }
    });

    const data = response.data.message;

    if (data === 'success') {
      alertMessage.value = 'Patente eliminada con éxito';
      // Forzar reactividad
      patents.value = []; // Limpia el array primero
      await getPatents(); // Obtí©n los contratos nuevamente
    } else {
      alertMessage.value = 'Error al eliminar la patente';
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

const editPatent = (id: number) => {
  router.push(`/patent/edit/${id}`); // Redirigir a la página de edición de contratos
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

const refreshPatents = () => {
  formData.value.branch_office_id = null;
  formData.value.year = null;
  formData.value.semester = null;
  getPatents();
};

onMounted(() => {
  const createPatentStatus = localStorage.getItem('create_patent_status');
  if (createPatentStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_patent_status');
  }

  const updatePatentStatus = localStorage.getItem('update_patent_status');
  if (updatePatentStatus === '1') {
    alertMessage.value = 'Actualizado con éxito';
    localStorage.removeItem('update_patent_status');
  }

  getPatents();
  getBranchOffices();
});

watch(currentPage, () => {
  getPatents();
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
    <v-col cols="12">
      <div v-if="isLoading" class="d-flex justify-center my-4">
        <img src="/public/assets/loader/loader.gif" alt="Cargando..." />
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
                  <v-label class="mb-2">Aí±o</v-label>
                  <v-select
                    color="primary"
                    label="Selecciona un Aí±o"
                    density="comfortable"
                    variant="outlined"
                    hide-details
                    v-model="formData.year"
                    :items="years"
                  >
                  </v-select>
                </v-col>
                <v-col cols="12" lg="4">
                  <v-label class="mb-2">Semestre</v-label>
                  <v-select
                    color="primary"
                    label="Selecciona un Semestre"
                    density="comfortable"
                    variant="outlined"
                    hide-details
                    v-model="formData.semester"
                    :items="semesters"
                    item-title="text"
                    item-value="value"
                  >
                  </v-select>
                </v-col>
                <v-col cols="12" class="text-end">
                  <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="searchForm">
                    <SvgSprite name="custom-search" style="width: 16px; height: 16px; margin-right: 8px;" />
                    Buscar
                  </v-btn>
                  <v-btn color="warning" rounded="md" @click="refreshPatents" variant="flat">
                    <SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />
                    Refrescar
                  </v-btn>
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
              <v-btn @click="createPatent" variant="flat" color="primary" size="small" rounded="md" v-if="rol_id == 1 || rol_id == 2">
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
                <th class="text-start text-uppercase text-caption font-weight-bold">Aí±o</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Semestre</th>
                <th class="text-start text-uppercase text-caption font-weight-bold"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="patent in patents" :key="patent.id">
                <td>{{ patent.id }}</td>
                <td>{{ patent.branch_office }}</td>
                <td>{{ patent.year }}</td>
                <td>{{ patent.semester }}</td>
                <td>
                  <v-btn color="warning" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Editar patente" @click="editPatent(patent.id)" v-if="rol_id === 1 || rol_id === 2">
                    <SvgSprite name="custom-edit" style="width: 20px; height: 20px" />
                  </v-btn>
                  <v-btn color="success" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Descargar patente" @click="downloadPatent(patent.id)">
                    <SvgSprite name="custom-download-outline" style="width: 20px; height: 20px" />
                  </v-btn>
                  <v-btn color="error" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Eliminar patente" @click="deletePatent(patent.id)" v-if="rol_id === 1 || rol_id === 2">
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
            @input="getPatents"
          />
        </v-card>
      </template>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>
