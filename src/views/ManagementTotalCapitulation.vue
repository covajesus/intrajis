<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter(); // Inicializa el router

// Configuración responsive
const { totalVisible, density } = useResponsivePagination();

// Definir la interfaz Contract
interface Capitulation {
    rut: string;
    full_name: string;
    amount: number | string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiTableCard from '@/components/shared/UiTableCard.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

// theme breadcrumb
const page = ref({ title: 'Pagar Rendiciones' });
const breadcrumbs = ref([
  {
    title: 'Documentos',
    disabled: false,
    href: '#'
  },
  {
    title: 'Pagar Rendiciones',
    disabled: true,
    href: '#'
  }
]);

const total_capitulations = ref<Capitulation[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const branch_offices = ref([]);
const total_all_capitulations = ref(0);

const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);

const createCapitulation = () => {
  router.push('/capitulation/create'); // Redirigir a la página de creación de contratos
};

const getCapitulations = async () => {
  isLoading.value = true;
  try {
    const accessToken = localStorage.getItem('accessToken');

    const response = await axios.get('http://127.0.0.1:8000/api/capitulations/total_accepted_capitulations', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });

    total_capitulations.value = response.data.message;
    
    // Calcular el total general de todas las capitulaciones
    total_all_capitulations.value = total_capitulations.value.reduce((total, capitulation) => {
      const amount = typeof capitulation.amount === 'string' ? parseFloat(capitulation.amount) : capitulation.amount;
      return total + (isNaN(amount) ? 0 : amount);
    }, 0);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de rendiciones:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const payCapitulation = (id: string) => {
  router.push(`/capitulation/detail/${id}`);
};

const formatNumber = (value: number | string): string => {
  if (!value || value === 0 || value === '0') return '0';
  // Convertir a número si es string
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '0';
  // Usar toLocaleString con configuración alemana que usa puntos como separadores de miles
  const formatted = num.toLocaleString('de-DE');
  console.log(`Formatting ${value} (${typeof value}) -> ${formatted}`);
  return formatted;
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

const searchForm = async () => {
  isSearching.value = true;
  isLoading.value = true;
  searchActive.value = true;
  try {
    // ...agrega aquí­ la lógica de búsqueda si tienes filtros...
    await getCapitulations();
  } catch (error) {
    console.error('Error en la búsqueda:', error);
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
  await getCapitulations();
  isRefreshing.value = false;
  isLoading.value = false;
};

onMounted(() => {
  const createCapitulationStatus = localStorage.getItem('create_capitulation_status');
  if (createCapitulationStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_capitulation_status');
  }

  const acceptrejectCapitulationStatus = localStorage.getItem('accept_reject_capitulation_status');
  if (acceptrejectCapitulationStatus === '1') {
    alertMessage.value = 'Estatus actualizado con éxito';
    localStorage.removeItem('accept_reject_capitulation_status');
  }

  const updateCapitulationStatus = localStorage.getItem('update_capitulation_status');
  if (updateCapitulationStatus === '1') {
    alertMessage.value = 'Actualizado con éxito';
    localStorage.removeItem('update_capitulation_status');
  }

  getCapitulations();
  getBranchOffices();
});

watch(currentPage, async () => {
  isLoading.value = true;
  if (searchActive.value /* && filtros activos */) {
    await searchForm();
  } else {
    await getCapitulations();
  }
  isLoading.value = false;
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
      <template v-else>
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
            <v-spacer></v-spacer>
            <v-toolbar-title class="text-h6">
              <strong>Total General: ${{ formatNumber(total_all_capitulations) }}</strong>
            </v-toolbar-title>
          </v-toolbar>
          <v-divider></v-divider>
          <v-table class="bordered-table rounded-0" hover>
            <thead class="bg-containerBg">
              <tr>
                <th class="text-start text-uppercase text-caption font-weight-bold">RUT</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Trabajador</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Monto</th>
                <th class="text-start text-uppercase text-caption font-weight-bold"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="total_capitulation in total_capitulations" :key="total_capitulation.rut">
                <td>{{ total_capitulation.rut }}</td>
                <td>{{ total_capitulation.full_name }}</td>
                <td>${{ formatNumber(total_capitulation.amount) }}</td>
                <td>
                  <v-btn color="warning" aria-label="button" variant="flat" icon rounded="md" class="mx-2" @click="payCapitulation(total_capitulation.rut)">
                    <SvgSprite name="custom-search" style="width: 20px; height: 20px" />
                  </v-btn>
                </td>
              </tr>
            </tbody>
          </v-table>
          <v-pagination
            v-if="total_capitulations.length > 0"
            v-model="currentPage"
            :length="1"
            :total-visible="totalVisible"
            :density="density"
          />
        </v-card>
      </template>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>
