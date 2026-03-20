<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';

const router = useRouter();

// Configuración de paginación responsive
const { totalVisible, density } = useResponsivePagination();

const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);

interface User {
  id: number;
  rut: string;
  full_name: string;
  email: string;W
}

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Usuarios' });
const breadcrumbs = ref([
  {
    title: 'Datos Maestros',
    disabled: false,
    href: '#'
  },
  {
    title: 'Usuarios',
    disabled: true,
    href: '#'
  }
]);

const users = ref<User[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const rolId = ref(0);

const formData = ref({
    rut: '' as string,
    full_name: '' as string,
    email: '' as string,
    phone: '' as string
});

const createUser = () => {
  router.push('/user/create');
};

const searchActive = ref(false); // Saber si hay búsqueda activa

const getUsers = async () => {
  isLoading.value = true;
  try {
    const token = localStorage.getItem('accessToken');
    const dataToSend = { page: currentPage.value };

    const response = await axios.post('http://127.0.0.1:8000/api/users/', dataToSend, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = response.data.message;
    users.value = data.data;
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
    const token = localStorage.getItem('accessToken');
    const payload = {
      page: currentPage.value,
      rut: formData.value.rut || '',
    };

    const response = await axios.post('http://127.0.0.1:8000/api/users/', payload, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = response.data.message;
    users.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error) {
    console.error('Error al buscar la patente:', error);
  } finally {
    isSearching.value = false;
    isLoading.value = false;
  }
};

const deleteUser = async (id: number) => {
  const token = localStorage.getItem('accessToken');
  const confirmation = confirm('¿Desea borrar el registro?');
  if (!confirmation) return;

  try {
    const response = await axios.delete('http://127.0.0.1:8000/api/users/delete/' + id, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      }
    });

    const data = response.data.message;

    if (data === 'success') {
      alertMessage.value = 'Usuario eliminado con éxito';
      users.value = [];
      await getUsers();
    } else {
      alertMessage.value = 'Error al eliminar el usuario';
    }
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de usuarios:', error);
    }
  }
};

const editUser = (id: number) => {
  router.push(`/user/edit/${id}`);
};

onMounted(() => {
  const createUserStatus = localStorage.getItem('create_user_status');
  if (createUserStatus === '1') {
    alertMessage.value = 'Guardado con éxito';
    localStorage.removeItem('create_user_status');
  }

  const updateUserStatus = localStorage.getItem('update_user_status');
  if (updateUserStatus === '1') {
    alertMessage.value = 'Actualizado con éxito';
    localStorage.removeItem('update_user_status');
  }

  rolId.value = Number(localStorage.getItem('rolId'));

  if (rolId.value === null) {
    window.location.reload();
  }

  getUsers();
});

const refreshForm = async () => { 
  isRefreshing.value = true;
  isLoading.value = true;
  formData.value = {
    rut: '',
    full_name: '',
    email: '',
    phone: ''
  };
  searchActive.value = false;
  currentPage.value = 1;
  await getUsers();
  isRefreshing.value = false;
  isLoading.value = false;
};

watch(currentPage, async () => {
  isLoading.value = true;
  if (searchActive.value && formData.value.rut) {
    await searchForm();
  } else {
    await getUsers();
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
                <v-col cols="12" lg="4">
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
              <v-btn @click="createUser" variant="flat" color="primary" size="small" rounded="md"><SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />Agregar</v-btn>
            </template>
          </v-toolbar>
          <v-divider></v-divider>
          <v-table class="bordered-table rounded-0" hover>
            <thead class="bg-containerBg">
              <tr>
                <th class="text-start text-uppercase text-caption font-weight-bold">RUT</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Nombre Completo</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Correo</th>
                <th class="text-start text-uppercase text-caption font-weight-bold"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in users" :key="user.id">
                <td>{{ user.rut }}</td>
                <td>{{ user.full_name }}</td>
                <td>{{ user.email }}</td>
                <td>
                  <v-btn color="warning" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Editar usuario" @click="editUser(user.id)">
                    <SvgSprite name="custom-edit" style="width: 20px; height: 20px" />
                  </v-btn>

                  <v-btn color="error" aria-label="button" variant="flat" icon rounded="md" class="mx-2" title="Eliminar usuario" @click="deleteUser(user.id)" v-if="rolId === 1">
                    <SvgSprite name="custom-trash-fill" style="width: 20px; height: 20px" />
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
            @input="getUsers"
          />
        </v-card>
      </template>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>



