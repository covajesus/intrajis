<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();
const isLoading = ref(false);

interface Intership {
  id: number;
  branch_office: string;
  intern: string;
  full_name: string;
  branch_office_id: number;
  added_date: string;
}

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Pasantías de Sucursales' });
const breadcrumbs = ref([
  {
    title: 'Documentos',
    disabled: false,
    href: '#'
  },
  {
    title: 'Pasantías de Sucursales',
    disabled: true,
    href: '#'
  }
]);

const interships = ref<Intership[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const branch_offices = ref([]);

const formData = ref({
    branch_office_id: null as number | null
});

const createIntership = () => {
  router.push('/intership/create');
};

const reviewIntership = (id: number) => {
  router.push('/intership/review/' + id);
};

const getInterships = async () => {
  isLoading.value = true;

  try {
    const token = localStorage.getItem('accessToken');
    const dataToSend = { page: currentPage.value };

    const response = await axios.post('http://127.0.0.1:8000/api/interships/', dataToSend, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}` 
      }
    });

    const data = response.data.message;

    interships.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de pasantías:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const searchForm = async () => {
  isLoading.value = true;

  const token = localStorage.getItem('accessToken');

  try {
    const payload = {
      page: currentPage.value,
      branch_office_id: formData.value.branch_office_id || null,
    };

    const response = await axios.post('http://127.0.0.1:8000/api/interships/', payload, {
      headers: {
        accept: 'application/json',
        Authorization: `Bearer ${token}` 
      },
    });

    const data = response.data.message;
    interships.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    console.error('Error al buscar la patente:', error);
  } finally {
    isLoading.value = false;
  }
};

const refreshForm = async () => { 
  formData.value = {
    branch_office_id: null as number | null
  };

  getInterships();
};

const deleteIntership = async (id: number) => {
  isLoading.value = true;

  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return;

  try {
    const response = await axios.delete('http://127.0.0.1:8000/api/interships/delete/' + id, {
      headers: {
        accept: 'application/json'
      }
    });

    const data = response.data.message;

    if (data === 'success') {
      alertMessage.value = 'Pasantía eliminada con éxito';

      interships.value = [];
      await getInterships();
    } else {
      alertMessage.value = 'Error al eliminar la pasantía';
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de pasantías:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const getBranchOffices = async () => {
  isLoading.value = true;
  const token = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${token}` }
    });
    branch_offices.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener las sucursales:', error);

    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  const createIntershipStatus = localStorage.getItem('create_interships_status');
  if (createIntershipStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_interships_status');
  }

  const updateIntershipStatus = localStorage.getItem('update_intership_status');
  if (updateIntershipStatus === '1') {
    alertMessage.value = 'Actualizado con éxito';
    localStorage.removeItem('update_intership_status');
  }

  getInterships();
  getBranchOffices();
});

watch(currentPage, () => {
    getInterships();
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
      <v-card  v-if="isLoading == false" variant="flat" rounded="lg">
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
      <v-card  v-if="isLoading == false" variant="outlined" elevation="1" class="bg-surface mt-8">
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
            <v-btn @click="createIntership" variant="flat" color="primary" size="small" rounded="md">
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
              <th class="text-start text-uppercase text-caption font-weight-bold">Colaborardor</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="intership in interships" :key="intership.id">
              <td>{{ intership.id }}</td>
              <td>{{ intership.full_name }}</td>
              <td>{{ intership.branch_office }}</td>
              <td>{{ intership.added_date }}</td>
              <td>
                <v-btn color="success" aria-label="button" variant="flat" icon rounded="md" class="mx-2" @click="reviewIntership(intership.id)">
                  <SvgSprite name="custom-page-outline" style="width: 20px; height: 20px" />
                </v-btn>
                <v-btn color="error" aria-label="button" variant="flat" icon rounded="md" class="mx-2" @click="deleteIntership(intership.id)">
                  <SvgSprite name="custom-trash-fill" style="width: 20px; height: 20px" />
                </v-btn>
                
              </td>
            </tr>
          </tbody>
        </v-table>

        <v-pagination
          v-if="totalItems > 0"
          v-model="currentPage"
          :length="Math.ceil(totalItems / itemsPerPage)"
          :total-visible="7"
          @input="getInterships"
        />
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>


