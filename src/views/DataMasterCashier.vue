<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter(); // Inicializa el router
const isLoading = ref(false);

// Configuración de paginación responsive
const { totalVisible, density } = useResponsivePagination();

// Definir la interfaz Contract
interface Cashier {
  id: number;
  branch_office: string;
  cashier: string;
  available_folios: number;
  rustdesk: string;
  anydesk: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Cajas' });
const breadcrumbs = ref([
  {
    title: 'Datos Maestros',
    disabled: false,
    href: '#'
  },
  {
    title: 'Cajas',
    disabled: true,
    href: '#'
  }
]);

// table data
const cashiers = ref<Cashier[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const formData = ref({
  cashier_id: '', // Campo para el ID de la caja
  branch_office_id: null // Campo para el ID de la sucursal
});
const branch_offices = ref([]); // Almacena las sucursales

const createCashier = () => {
  router.push('/cashier/create'); // Redirigir a la página de creación de ivas
};

const getCashiers = async () => {
  isLoading.value = true; // Iniciar el estado de carga
  const token = localStorage.getItem('accessToken');

  try {
    const dataToSend = { page: currentPage.value };

    const response = await axios.post('http://127.0.0.1:8000/api/cashiers/get_list', dataToSend, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });
    const data = response.data.message;
    console.log(data);
    cashiers.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de clientes:', error);
    }
  } finally {
    isLoading.value = false; // Finalizar el estado de carga
  }
};

const searchForm = async () => {
  const token = localStorage.getItem('accessToken');

  try {
    // Crear el objeto de datos a enviar
    const payload = {
      page: currentPage.value,
      cashier_id: formData.value.cashier_id || '', // Asegurarse de que el campo no sea undefined
      branch_office_id: formData.value.branch_office_id || '' // Asegur
    };

    // Realizar la solicitud
    const response = await axios.post('http://127.0.0.1:8000/api/cashiers/search', payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    // Asignar los datos de la respuesta a las variables correspondientes
    const data = response.data.message;
    cashiers.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    // Manejo de errores
    console.error('Error al buscar la patente:', error);
  }
};

const deleteCashier = async (id: number) => {
  isLoading.value = true; // Iniciar el estado de carga
  const token = localStorage.getItem('accessToken');
  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return; // Salir si el usuario cancela

  try {
    const response = await axios.delete('http://127.0.0.1:8000/api/cashier/delete/' + id, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const data = response.data.message;

    if (data === 1) {
      alertMessage.value = 'Caja eliminada con éxito';
      // Forzar reactividad
      cashiers.value = []; // Limpia el array primero
      await getCashiers(); // Obtón los contratos nuevamente
    } else {
      alertMessage.value = 'Error al eliminar la caja';
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de cajas:', error);
    }
  } finally {
    isLoading.value = false; // Finalizar el estado de carga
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

const editCashier = (id: number) => {
  router.push(`/cashier/edit/${id}`); // Redirigir a la página de edición de contratos
};

// Verificar el estado al montar el componente
onMounted(() => {
  const createCashierStatus = localStorage.getItem('create_cashier_status');
  if (createCashierStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_cashier_status'); // Limpiar el estado
  }

  const editCashierStatus = localStorage.getItem('edit_cashier_status');
  if (editCashierStatus === '1') {
    alertMessage.value = 'Actualizado con éxito';
    localStorage.removeItem('edit_cashier_status'); // Limpiar el estado
  }

  getCashiers();
  getBranchOffices();
});

watch(currentPage, () => {
  getCashiers();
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
                <v-label class="mb-2">N° de Caja</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="N° de Caja"
                  variant="outlined"
                  density="comfortable"
                  aria-label="rut"
                  type="text"
                  hide-details
                  v-model="formData.cashier_id"
                >
                </v-text-field>
              </v-col>
              
              <v-col cols="12" class="text-end">
                <v-btn color="success" rounded="md" variant="flat" class="me-4" @click="searchForm"><SvgSprite name="custom-search" style="width: 16px; height: 16px; margin-right: 8px;" />Buscar </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-card>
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
            <v-btn @click="createCashier" variant="flat" color="primary" size="small" rounded="md"><SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />Agregar</v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Id</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Caja</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Folios Disponibles</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Rustdesk</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Anydesk</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="cashier in cashiers" :key="cashier.id">
              <td>{{ cashier.id }}</td>
              <td>{{ cashier.branch_office }}</td>
              <td>{{ cashier.cashier }}</td>
              <td>{{ cashier.available_folios }}</td>
              <td>{{ cashier.rustdesk }}</td>
              <td>{{ cashier.anydesk }}</td>
              <td>
                <v-btn color="warning" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Editar cajero" @click="editCashier(cashier.id)">
                  <SvgSprite name="custom-edit" style="width: 20px; height: 20px" />
                </v-btn>

                <v-btn color="error" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Eliminar cajero" @click="deleteCashier(cashier.id)">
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
          @input="getCashiers"
        />
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>

