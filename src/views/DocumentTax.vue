<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router

// Definir la interfaz Contract
interface Tax {
    id: number;
    month: number;
    year: number;
    support: string;
    added_date: string;
    updated_date: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiTableCard from '@/components/shared/UiTableCard.vue';

// theme breadcrumb
const page = ref({ title: 'IVA' });
const breadcrumbs = ref([
  {
    title: 'Documentos',
    disabled: false,
    href: '#'
  },
  {
    title: 'IVA',
    disabled: true,
    href: '#'
  }
]);

// table data
const taxes = ref<Tax[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const formData = ref({
  period: '', // Cambia aquí
});
const rol_id = ref<number | null>(Number(localStorage.getItem('rolId')) || null);

const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);

const createTax = () => {
  router.push('/tax/create'); // Redirigir a la página de creación de ivas
};

const getTaxes = async () => {
  isLoading.value = true;
  try {
    const dataToSend = { page: currentPage.value };
    
    const response = await axios.post(
      'http://127.0.0.1:8000/api/taxes/',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    
    const data = response.data.message;
    console.log(data);
    taxes.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de ivas:', error);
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
    // Crear el objeto de datos a enviar
    const payload = {
      page: currentPage.value,
      period: formData.value.period || null,
    };

    // Realizar la solicitud
    const response = await axios.post('http://127.0.0.1:8000/api/taxes/', payload, {
      headers: {
        accept: 'application/json',
      },
    });

    // Asignar los datos de la respuesta a las variables correspondientes
    const data = response.data.message;
    taxes.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    // Manejo de errores
    console.error('Error al buscar la patente:', error);
  } finally {
    isSearching.value = false;
    isLoading.value = false;
  }
};

const refreshForm = async () => {
  isRefreshing.value = true;
  isLoading.value = true;
  formData.value.period = '';
  searchActive.value = false;
  currentPage.value = 1;
  await getTaxes();
  isRefreshing.value = false;
  isLoading.value = false;
};

const downloadTax = async (id: number) => {
  try {
    // Realizar la solicitud GET para descargar el archivo
    const response = await axios.get(
      `http://127.0.0.1:8000/api/taxes/download/${id}`,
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
      console.error('Error al obtener el iva:', error);
    }
  }
};

const deleteTax = async (id: number) => {
  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return; // Salir si el usuario cancela
  
  try {
      const response = await axios.delete(
      'http://127.0.0.1:8000/api/taxes/delete/' + id,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    const data = response.data.message;

    if (data === 'success') {
      alertMessage.value = 'IVA eliminado con éxito';
      // Forzar reactividad
      taxes.value = []; // Limpia el array primero
      await getTaxes(); // Obtón los contratos nuevamente
    } else {
      alertMessage.value = 'Error al eliminar el IVA';
    }

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de IVA:', error);
    }
  }
}

const editTax = (id: number) => {
  router.push(`/tax/edit/${id}`); // Redirigir a la página de edición de contratos
};

const formatDate = (dateString: string) => {
  // Extraer el año y el mes del string recibido
  const [year, month] = dateString.split('-');
  
  // Crear la fecha, ajustando el mes sumando 1 (porque JavaScript usa óndices de mes de 0 a 11)
  const date = new Date(Number(year), Number(month) - 1, 1); // Ajustamos el mes restando 1

  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long' }; // Formato mes largo y año
  const formattedDate = date.toLocaleDateString('es-ES', options); // Fecha en español
  
  return formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1); // Capitaliza la primera letra
};

// Verificar el estado al montar el componente
onMounted(() => {
  const createTaxStatus = localStorage.getItem('create_tax_status');
  if (createTaxStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_tax_status'); // Limpiar el estado
  }
  
  getTaxes();
});

watch(currentPage, async () => {
  isLoading.value = true;
  if (searchActive.value && formData.value.period) {
    await searchForm();
  } else {
    await getTaxes();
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
      <template v-else>
        <v-card variant="flat" rounded="lg">
          <v-card variant="outlined" rounded="lg">
            <div class="pa-5">
              <h5 class="text-subtitle-1 mb-0">Buscador</h5>
            </div>

            <v-divider></v-divider>
            <v-card-text>
              <v-row>
                <v-col cols="12" lg="12">
                  <v-label class="mb-2">Periodo</v-label>
                  <v-text-field
                    v-model="formData.period"
                    type="month"
                    :disabled="isSearching || isRefreshing"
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
              <v-btn @click="createTax" variant="flat" color="primary" size="small" rounded="md" v-if="rol_id == 1 || rol_id == 2">
                <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
                Agregar
              </v-btn>
            </template>
          </v-toolbar>
          <v-divider></v-divider>
          <v-table class="bordered-table rounded-0" hover>
            <thead class="bg-containerBg">
              <tr>
                <th class="text-start text-uppercase text-caption font-weight-bold">Periodo</th>
                <th class="text-start text-uppercase text-caption font-weight-bold"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="tax in taxes" :key="tax.id">
                <td>{{ formatDate(tax.period) }}</td>
                <td>
                  <v-btn 
                    color="warning" 
                    aria-label="button" 
                    variant="flat" 
                    icon 
                    rounded="md"
                    class="mx-2"
                    @click="editTax(tax.id)"
                    v-if="rol_id === 1 || rol_id === 2"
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
                    @click="downloadTax(tax.id)"  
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
                    @click="deleteTax(tax.id)"
                    v-if="rol_id === 1 || rol_id === 2"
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
      </template>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>


