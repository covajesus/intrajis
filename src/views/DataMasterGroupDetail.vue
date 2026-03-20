<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter(); // Inicializa el router

// Configuración responsive
const { totalVisible, density } = useResponsivePagination();

const isLoading = ref(false);

// Definir la interfaz Contract
interface GroupDetail {
  id: number;
    group_detail: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// theme breadcrumb
const page = ref({ title: 'Detalle de Grupos' });
const breadcrumbs = ref([
  {
    title: 'Datos Maestros',
    disabled: false,
    href: '#'
  },
  {
    title: 'Detalle de Grupos',
    disabled: true,
    href: '#'
  }
]);

// table data
const group_details = ref<GroupDetail[]>([]); // Aplicar la interfaz Contract a contracts
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>(''); // Variable para mostrar el mensaje de alerta

const createExpenseType = () => {
  router.push('/group_detail/create');
};

const getGroupDetails = async () => {
  isLoading.value = true; // Iniciar el estado de carga
  const token = localStorage.getItem('accessToken');

  try {
    const dataToSend = { page: currentPage.value };

    const response = await axios.post('http://127.0.0.1:8000/api/group_details/', dataToSend, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });
    const data = response.data.message;
    console.log(data);
    group_details.value = data.data;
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

const deleteGroupDetail = async (id: number) => {
  isLoading.value = true; // Iniciar el estado de carga
  const token = localStorage.getItem('accessToken');
  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return; // Salir si el usuario cancela

  try {
    const response = await axios.delete('http://127.0.0.1:8000/api/group_details/delete/' + id, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}`
      }
    });

    const data = response.data.message;

    if (data === 'success') {
      alertMessage.value = 'Detalle de grupo borrado con éxito';
      // Forzar reactividad
      group_details.value = []; // Limpia el array primero
      await getGroupDetails(); // Obtón los contratos nuevamente
    } else {
      alertMessage.value = 'Error al eliminar el detalle de grupo';
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al borrar el tipo de gasto:', error);
    }
  } finally {
    isLoading.value = false; // Finalizar el estado de carga
  }
};

const editGroupDetail = (id: number) => {
  router.push(`/group_detail/edit/${id}`); // Redirigir a la página de edición de contratos
};

// Verificar el estado al montar el componente
onMounted(() => {
  const createGroupDetailStatus = localStorage.getItem('create_group_detail_status');
  if (createGroupDetailStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_group_detail_status'); // Limpiar el estado
  }

  const editGroupDetailStatus = localStorage.getItem('edit_group_detail_status');
  if (editGroupDetailStatus === '1') {
    alertMessage.value = 'Actualizado con éxito';
    localStorage.removeItem('edit_group_detail_status'); // Limpiar el estado
  }


  getGroupDetails();
});

watch(currentPage, () => {
 getGroupDetails();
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
            <v-btn @click="createExpenseType" variant="flat" color="primary" size="small" rounded="md"><SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />Agregar</v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Detalle de Grupo</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="group_detail in group_details" :key="group_detail.id">
              <td>{{ group_detail.group_detail }}</td>
              <td>
                <v-btn
                  color="warning"
                  aria-label="button"
                  variant="flat"
                  icon
                  rounded="md"
                  class="mx-2"
                  title="Editar detalle de grupo"
                  @click="editGroupDetail(group_detail.id)"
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
                  title="Eliminar detalle de grupo"
                  @click="deleteGroupDetail(group_detail.id)"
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
          @input="getExpenseTypes"
        />
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>

