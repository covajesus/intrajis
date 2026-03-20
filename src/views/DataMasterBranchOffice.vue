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
interface BranchOffice {
  id: number;
  branch_office: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Sucursales' });
const breadcrumbs = ref([
  {
    title: 'Datos Maestros',
    disabled: false,
    href: '#'
  },
  {
    title: 'Sucursales',
    disabled: true,
    href: '#'
  }
]);

// table data
const branch_offices = ref<BranchOffice[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta
const formData = ref({
  supervisor: '' // Cambia aquí
});

const createBranchOffice = () => {
  router.push('/branch_office/create'); // Redirigir a la página de creación de ivas
};

const getBranchOffices = async () => {
  isLoading.value = true; // Iniciar el estado de carga
  const token = localStorage.getItem('accessToken');

  try {
    const dataToSend = { page: currentPage.value };

    const response = await axios.post('http://127.0.0.1:8000/api/branch_offices/get_full_data/', dataToSend, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });
    const data = response.data.message;
    console.log(data);
    branch_offices.value = data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de sucursales:', error);
    }
  } finally {
    isLoading.value = false; // Finalizar el estado de carga
  }
};

const searchForm = async () => {
  try {
    // Crear el objeto de datos a enviar
    const payload = {
      page: currentPage.value,
      rut: formData.value.rut || null
    };

    // Realizar la solicitud
    const response = await axios.post('http://127.0.0.1:8000/api/branch_offices/', payload, {
      headers: {
        accept: 'application/json'
      }
    });

    // Asignar los datos de la respuesta a las variables correspondientes
    const data = response.data.message;
    branch_offices.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    // Manejo de errores
    console.error('Error al buscar la sucursal:', error);
  }
};

const deleteBranchOffice = async (id: number) => {
  isLoading.value = true; // Iniciar el estado de carga
  const token = localStorage.getItem('accessToken');
  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return; // Salir si el usuario cancela

  try {
    const response = await axios.delete('http://127.0.0.1:8000/api/branch_offices/delete/' + id, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const data = response.data.message;

    if (data === 1) {
      alertMessage.value = 'Sucursal eliminada con éxito';
      // Forzar reactividad
      branch_offices.value = []; // Limpia el array primero
      await getBranchOffices(); // Obtón los contratos nuevamente
    } else {
      alertMessage.value = 'Error al eliminar la sucursal';
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de sucursales:', error);
    }
  } finally {
    isLoading.value = false; // Finalizar el estado de carga
  }
};

const editBranchOffice = (id: number) => {
  router.push(`/branch_office/edit/${id}`); // Redirigir a la página de edición de contratos
};

// Verificar el estado al montar el componente
onMounted(() => {
  const createBranchOfficeStatus = localStorage.getItem('create_branch_office_status');
  if (createBranchOfficeStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_branch_office_status'); // Limpiar el estado
  }

  const editBranchOfficeStatus = localStorage.getItem('edit_branch_office_status');
  if (editBranchOfficeStatus === '1') {
    alertMessage.value = 'Actualizado con éxito';
    localStorage.removeItem('edit_branch_office_status'); // Limpiar el estado
  }


  getBranchOffices();
});

watch(currentPage, () => {
  getBranchOffices();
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
            <v-btn @click="createBranchOffice" variant="flat" color="primary" size="small" rounded="md"><SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />Agregar</v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="branch_office in branch_offices" :key="branch_office.id">
              <td>{{ branch_office.branch_office }}</td>
              <td>
                <v-btn
                  color="warning"
                  aria-label="button"
                  variant="flat"
                  icon
                  rounded="md"
                  class="mx-2"
                  title="Editar sucursal"
                  @click="editBranchOffice(branch_office.id)"
                >
                  <SvgSprite name="custom-edit" style="width: 20px; height: 20px" />
                </v-btn>

                <v-btn
                  color="error"
                  aria-label="button"
                  variant="flat"
                  icon
                  rounded="md"
                  class="mx-2"
                  title="Eliminar sucursal"
                  @click="deleteBranchOffice(branch_office.id)"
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
          @input="getBranchOffices"
        />
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>

