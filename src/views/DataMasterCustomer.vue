<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter(); // Inicializa el router

// Configuración de paginación responsive
const { totalVisible, density } = useResponsivePagination();

const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false); // Saber si hay búsqueda activa

// Definir la interfaz Contract
interface Customer {
    id: number;
    rut: string;
    region: string;
    commune: string;
    customer: string;
    email: string;
    activity: string;
    address: string;
    added_date: string;
    updated_date: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import UiTableCard from '@/components/shared/UiTableCard.vue';

// theme breadcrumb
const page = ref({ title: 'Clientes' });
const breadcrumbs = ref([
  {
    title: 'Datos Maestros',
    disabled: false,
    href: '#'
  },
  {
    title: 'Clientes',
    disabled: true,
    href: '#'
  }
]);

// table data
const customers = ref<Customer[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const formData = ref({
  rut: '', // Cambia aquí
});

const createCustomer = () => {
  router.push('/customer/create'); // Redirigir a la página de creación de clientes
};

const getCustomers = async () => {
  isLoading.value = true;
  try {
    const dataToSend = { page: currentPage.value };
    
    const response = await axios.post(
      'http://127.0.0.1:8000/api/customers/',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    
    const data = response.data.message;
    console.log(data);
    customers.value = data.data;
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
      rut: formData.value.rut || null,
    };

    // Realizar la solicitud
    const response = await axios.post('http://127.0.0.1:8000/api/customers/', payload, {
      headers: {
        accept: 'application/json',
      },
    });

    // Asignar los datos de la respuesta a las variables correspondientes
    const data = response.data.message;
    customers.value = data.data;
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
  formData.value.rut = '';
  searchActive.value = false;
  currentPage.value = 1;
  await getCustomers();
  isRefreshing.value = false;
  isLoading.value = false;
};

const deleteCustomer = async (id: number) => {
  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return; // Salir si el usuario cancela
  
  try {
      const response = await axios.delete(
      'http://127.0.0.1:8000/api/customers/delete/' + id,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );

    const data = response.data.message;
    console.log(data)
    if (data === 'success') {
      alertMessage.value = 'Cliente eliminado con éxito';
      // Forzar reactividad
      customers.value = []; // Limpia el array primero
      await getCustomers(); // Obtón los contratos nuevamente
    } else {
      alertMessage.value = 'Error al eliminar el Cliente';
    }

  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de clientes:', error);
    }
  }
}

const editCustomer = (id: number) => {
  router.push(`/customer/edit/${id}`); // Redirigir a la página de edición de contratos
};

// Verificar el estado al montar el componente
onMounted(() => {
  const createCustomerStatus = localStorage.getItem('create_customer_status');
  if (createCustomerStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_customer_status'); // Limpiar el estado
  }
  
  getCustomers();
});

watch(currentPage, async () => {
  isLoading.value = true;
  if (searchActive.value && formData.value.rut) {
    await searchForm();
  } else {
    await getCustomers();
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
      <!-- Loader global -->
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
                    :disabled="isSearching || isRefreshing"
                  >
                  </v-text-field>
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
              <v-btn @click="createCustomer" variant="flat" color="primary" size="small" rounded="md"><SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />Agregar</v-btn>
            </template>
          </v-toolbar>
          <v-divider></v-divider>
          <v-table class="bordered-table rounded-0" hover>
            <thead class="bg-containerBg">
              <tr>
                <th class="text-start text-uppercase text-caption font-weight-bold">RUT</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Cliente</th>
                <th class="text-start text-uppercase text-caption font-weight-bold"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="customer in customers" :key="customer.id">
                <td>{{ customer.rut }}</td>
                <td>{{ customer.customer }}</td>
                <td>
                  <v-btn 
                    color="warning" 
                    aria-label="button" 
                    variant="flat" 
                    icon 
                    rounded="md"
                    class="mx-2"
                    title="Editar cliente"
                    @click="editCustomer(customer.id)"
                    >
                    <SvgSprite 
                      name="custom-edit" 
                      style="width: 20px; height: 20px" />
                  </v-btn>

                  <v-btn 
                    color="error" 
                    aria-label="button" 
                    variant="flat" 
                    icon 
                    rounded="md"
                    class="mx-2"
                    title="Eliminar cliente"
                    @click="deleteCustomer(customer.id)"
                  >
                    <SvgSprite 
                      name="custom-trash-fill" 
                      style="width: 20px; height: 20px" />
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
          />

        </v-card>
      </template>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>



