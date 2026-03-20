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

const page = ref({ title: 'Formulario de Mónoxido' });
const breadcrumbs = ref([
  {
    title: 'Documentos',
    disabled: false,
    href: '#'
  },
  {
    title: 'Formulario de Mónoxido',
    disabled: true,
    href: '#'
  }
]);

const carbon_monoxides = ref<Folio[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const totalAvailableReceipts = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');

const createCarbonMonoxide = () => {
  router.push('/carbon_monoxide/create');
};

const getCarbonMonoxides = async () => {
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
  }
};

const downloadCarbonMonoxide = async (id: number) => {
  try {
    // Realizar la solicitud GET para descargar el archivo
    const response = await axios.get(`http://127.0.0.1:8000/api/carbon_monoxides/download/${id}`, {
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

onMounted(() => {
  getCarbonMonoxides();
});

watch(currentPage, () => {
  getCarbonMonoxides();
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
            <v-btn @click="createCarbonMonoxide" variant="flat" color="primary" size="small" rounded="md"><SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />Agregar</v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Id</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Valor</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="carbon_monoxide in carbon_monoxides" :key="carbon_monoxide.id">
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
              <tr>

                <v-btn color="success" aria-label="button" variant="flat" icon rounded="md" class="mx-2" @click="downloadCarbonMonoxide(carbon_monoxide.id)">
                  <SvgSprite name="custom-download-outline" style="width: 20px; height: 20px" />
                </v-btn>

                <v-btn color="error" aria-label="button" variant="flat" icon rounded="md" class="mx-2" @click="deleteCarbonMonoxide(carbon_monoxide.id)">
                  <SvgSprite name="custom-trash-fill" style="width: 20px; height: 20px" />
                </v-btn>
              </tr>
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
            @input="getCarbonMonoxides"
        />

      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>

