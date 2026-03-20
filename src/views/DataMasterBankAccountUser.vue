
<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import axios from '@/utils/axios';
import { useRouter } from 'vue-router';
import { useResponsivePagination } from '@/utils/responsivePagination';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const formatDate = (dateString: string): string => {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

const router = useRouter();

// Configuración de paginación responsive
const { totalVisible, density } = useResponsivePagination();

interface BankAccountUser {
    id: number;
    rut: string;
    bank_account_name: string;
    bank_account_type_id: number;
    bank_account_number: string;
    bank_account_email: string;
    added_date: string;
}

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Cuenta Bancaria' });
const breadcrumbs = ref([
  {
    title: 'Datos Maestros',
    disabled: false,
    href: '#'
  },
  {
    title: 'Cuenta Bancaria',
    disabled: true,
    href: '#'
  }
]);


const bank_account_users = ref<BankAccountUser[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');
const alertType = ref<'success' | 'error'>('success');

// Obtener el rut del usuario autenticado (probando diferentes claves posibles)
const userRut = localStorage.getItem('userRut') || localStorage.getItem('rut') || localStorage.getItem('user_rut') || '';

// Computed para saber si el usuario ya tiene cuenta bancaria
const userHasAccount = computed(() => {
  // Verificar que bank_account_users.value existe y es un array antes de usar some()
  if (!bank_account_users.value || !Array.isArray(bank_account_users.value)) {
    return false;
  }
  return bank_account_users.value.some((acc: any) => acc.rut === userRut);
});

const createBankAccountUser = () => {
  router.push('/bank_account_user/create');
};

const editBankAccountUser = (id: number) => {
  router.push(`/bank_account_user/edit/${id}`);
};

const deleteBankAccountUser = async (id: number) => {
  if (confirm('¿Estás seguro de que deseas eliminar esta cuenta bancaria?')) {
    try {
      const accessToken = localStorage.getItem('accessToken');
      
      await axios.delete(
        `http://127.0.0.1:8000/api/bank_account_users/delete/${id}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        }
      );
      
      alertMessage.value = 'Cuenta bancaria eliminada exitosamente';
      alertType.value = 'success';
      
      // Ocultar mensaje después de 5 segundos
      setTimeout(() => {
        alertMessage.value = '';
      }, 5000);
      
      // Recargar datos
      getBankAccountUsers();
      
    } catch (error: unknown) {
      console.error('Error al eliminar la cuenta bancaria:', error);
      alertMessage.value = 'Error al eliminar la cuenta bancaria';
      alertType.value = 'error';
      
      setTimeout(() => {
        alertMessage.value = '';
      }, 5000);
    }
  }
};

const getBankAccountUsers = async () => {
  try {
    const dataToSend = { page: currentPage.value };

    const response = await axios.post(
      'http://127.0.0.1:8000/api/bank_account_users/',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
          Authorization: `Bearer ${localStorage.getItem('accessToken')}`
        },
      }
    );
    
    const data = response.data.message;
    bank_account_users.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: any) {
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener las cuentas bancarias:', error);
    }
  }
};

onMounted(() => {
  const updateBankAccountUserStatus = localStorage.getItem('create_bank_account_user_status');
  if (updateBankAccountUserStatus === '1') {
    alertMessage.value = 'Cuenta bancaria agregada con éxito';
    alertType.value = 'success';
    localStorage.removeItem('create_bank_account_user_status');
    
    // Refrescar datos automáticamente después de mostrar el mensaje
    setTimeout(() => {
      getBankAccountUsers();
    }, 100);
    
    // Limpiar el mensaje después de 5 segundos
    setTimeout(() => {
      alertMessage.value = '';
    }, 5000);
  } else {
    getBankAccountUsers();
  }
});

watch(currentPage, () => {
    getBankAccountUsers();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>

  <v-row>
    <v-alert v-if="alertMessage" :type="alertType">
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
            <v-btn v-if="!userHasAccount" @click="createBankAccountUser" variant="flat" color="primary" size="small" rounded="md">
              <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
              Agregar
            </v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">RUT</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Nombre Cuenta</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Número Cuenta</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Correo</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="bank_account_user in bank_account_users" :key="bank_account_user.id">
              <td>
                {{ bank_account_user.rut }}
              </td>
              <td>
                {{ bank_account_user.bank_account_name }}
              </td>
              <td>
                {{ bank_account_user.bank_account_number }}
              </td>
              <td>
                {{ bank_account_user.bank_account_email }}
              </td>
              <td>
                {{ formatDate(bank_account_user.added_date) }}
              </td>
              <td>
                <v-btn 
                    color="warning" 
                    aria-label="button" 
                    variant="flat" 
                    icon 
                    rounded="md"
                    class="mx-2"
                    title="Editar cuenta bancaria"
                    @click="editBankAccountUser(bank_account_user.id)"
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
                    title="Eliminar cuenta bancaria"
                    @click="deleteBankAccountUser(bank_account_user.id)"
                  >
                    <SvgSprite 
                      name="custom-trash-fill" 
                      style="width: 20px; height: 20px" />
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
          @input="getBankAccountUsers"
        />
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>
