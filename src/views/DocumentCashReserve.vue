<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter();
const { totalVisible, density } = useResponsivePagination();

interface CashReserve {
  id: number;
  branch_office: string;
  amount: number;
  added_date: string;
}

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Fondo de Cajas' });
const breadcrumbs = ref([
  {
    title: 'Documentos',
    disabled: false,
    href: '#'
  },
  {
    title: 'Fondo de Cajas',
    disabled: true,
    href: '#'
  }
]);

const cash_reserves = ref<CashReserve[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const branch_offices = ref([]);

const formData = ref({
  branch_office_id: null as number | null
});

const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);

const createCashReserve = () => {
  router.push('/cash_reserve/create');
};

const getCashReserves = async () => {
  isLoading.value = true;
  try {
    const dataToSend = { page: currentPage.value };

    const response = await axios.post('http://127.0.0.1:8000/api/cash_reserves/', dataToSend, {
      headers: {
        accept: 'application/json'
      }
    });

    const data = response.data.message;
    cash_reserves.value = data.data;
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
  isSearching.value = true;
  isLoading.value = true;
  searchActive.value = true;
  try {
    const payload = {
      page: currentPage.value,
      branch_office_id: formData.value.branch_office_id || null
    };

    const response = await axios.post('http://127.0.0.1:8000/api/cash_reserves/', payload, {
      headers: {
        accept: 'application/json'
      }
    });

    const data = response.data.message;
    cash_reserves.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    console.error('Error al buscar la patente:', error);
  } finally {
    isSearching.value = false;
    isLoading.value = false;
  }
};

const deleteCashReserve = async (id: number) => {
  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return;

  try {
    const response = await axios.delete('http://127.0.0.1:8000/api/cash_reserves/delete/' + id, {
      headers: {
        accept: 'application/json'
      }
    });

    const data = response.data.message;

    await getCashReserves();
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de fondos de cajas:', error);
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

onMounted(() => {
  const createCashReserveStatus = localStorage.getItem('create_cash_reserve_status');
  if (createCashReserveStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_cash_reserve_status');
  }

  const updateCashReserveStatus = localStorage.getItem('update_patent_status');
  if (updateCashReserveStatus === '1') {
    alertMessage.value = 'Actualizado con éxito';
    localStorage.removeItem('update_cash_reserve_status');
  }

  getCashReserves();
  getBranchOffices();
});

const refreshForm = async () => { 
  isRefreshing.value = true;
  isLoading.value = true;
  formData.value = {
    branch_office_id: null
  };
  searchActive.value = false;
  currentPage.value = 1;
  await getCashReserves();
  isRefreshing.value = false;
  isLoading.value = false;
};

watch(currentPage, async () => {
  isLoading.value = true;
  if (searchActive.value) {
    await searchForm();
  } else {
    await getCashReserves();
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
                <v-col cols="12" class="text-end">
                  <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="searchForm"><SvgSprite name="custom-search" style="width: 16px; height: 16px; margin-right: 8px;" />Buscar </v-btn>
                  
                  <v-btn color="warning" rounded="md" variant="flat" class="me-4" @click="refreshForm"><SvgSprite name="custom-refresh-2" style="width: 16px; height: 16px; margin-right: 8px;" />Refrescar </v-btn>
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
              <v-btn @click="createCashReserve" variant="flat" color="primary" size="small" rounded="md">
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
                <th class="text-start text-uppercase text-caption font-weight-bold">Caja</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Monto</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
                <th class="text-start text-uppercase text-caption font-weight-bold"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="cash_reserve in cash_reserves" :key="cash_reserve.id">
                <td>{{ cash_reserve.id }}</td>
                <td>{{ cash_reserve.branch_office }}</td>
                <td>{{ cash_reserve.cashier }}</td>
                <td>$. {{ cash_reserve.amount }}</td>
                <td>{{ cash_reserve.added_date }}</td>
                <td>
                  <v-btn
                    color="error"
                    aria-label="button"
                    variant="flat"
                    icon
                    rounded="md"
                    class="mx-2"
                    @click="deleteCashReserve(cash_reserve.id)"
                  >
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
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>


