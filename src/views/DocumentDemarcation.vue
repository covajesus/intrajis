<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter(); // Inicializa el router
const isLoading = ref(false);

// Definir la interfaz Contract
interface Demarcation {
  id: number;
  branch_office: string;
  added_date: string;
}

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Demarcaciones' });
const breadcrumbs = ref([
  {
    title: 'Formularios',
    disabled: false,
    href: '#'
  },
  {
    title: 'Demarcaciones',
    disabled: true,
    href: '#'
  }
]);

// table data
const demarcations = ref<Demarcation[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const branch_offices = ref([]);
const years = ref<number[]>([]); // Almacenar los aí±os en un array

const generateYears = () => {
  for (let year = 2010; year <= 2040; year++) {
    years.value.push(year);
  }
};

const getDemarcations = async () => {
  isLoading.value = true;

  try {
    const dataToSend = { page: currentPage.value };
    const token = localStorage.getItem('accessToken');

    const response = await axios.post('http://127.0.0.1:8000/api/demarcations/', dataToSend, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const data = response.data.message;
    console.log(data);
    demarcations.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de mantenimientos:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const deleteDemarcation = async (id: number) => {
  const confirmation = confirm('¿Desea borrar el registro?');
  const token = localStorage.getItem('accessToken');
  if (!confirmation) return; // Salir si el usuario cancela

  try {
    const response = await axios.delete('http://127.0.0.1:8000/api/demarcations/delete/' + id, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const data = response.data.message;

    demarcations.value = [];
    await getDemarcations();
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de mantenimientos:', error);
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

  const day = String(dateObj.getDate()).padStart(2, '0'); // Agrega un 0 al dí­a si es un solo dí­gito
  const month = String(dateObj.getMonth() + 1).padStart(2, '0'); // Agrega un 0 al mes si es un solo dí­gito
  const year = dateObj.getFullYear(); // Obtiene el aí±o

  return `${day}-${month}-${year}`; // Devuelve el formato DD-MM-YYYY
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

  getDemarcations();
  getBranchOffices();
  generateYears();
});

const reviewDemarcation = (id: number) => {
  router.push(`/demarcation/review/${id}`);
};

const createDemarcation = () => {
  router.push(`/demarcation/create`);
};

watch(currentPage, () => {
  getDemarcations();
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
              <v-btn @click="createDemarcation" variant="flat" color="primary" size="small" rounded="md">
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
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="demarcation in demarcations" :key="demarcation.id">
              <td>{{ demarcation.id }}</td>
              <td>{{ demarcation.branch_office }}</td>
              <td>{{ formatDate(demarcation.added_date) }}</td>
              <td>
                <v-btn color="success" aria-label="button" variant="flat" icon rounded="md" class="mx-2" @click="reviewDemarcation(demarcation.id)">
                  <SvgSprite name="custom-search" style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn color="error" aria-label="button" variant="flat" icon rounded="md" class="mx-2" @click="deleteDemarcation(demarcation.id)">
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
          @input="getDemarcations"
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
