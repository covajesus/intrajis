<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const router = useRouter();

interface TransbankStatement {
    id: number;
    code: string;
    amount: number;
    branch_office: string;
    original_date: string;
}

const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Cartola de Transbank' });
const breadcrumbs = ref([
  {
    title: 'Documentos',
    disabled: false,
    href: '#'
  },
  {
    title: 'Cartola',
    disabled: false,
    href: '#'
  },
  {
    title: 'Cartola de Transbank',
    disabled: true,
    href: '#'
  }
]);

const transbank_statements = ref<TransbankStatement[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');

const createTransbankStatement = () => {
  router.push('/transbank_statement/create');
};

const getTransbankStatement = async () => {
  try {
    const dataToSend = { page: currentPage.value };

    const response = await axios.post(
      'http://127.0.0.1:8000/api/transbank_statements/',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    const data = response.data.message;
    transbank_statements.value = data.data;
    totalItems.value = data.total_items;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la cartola:', error);
    }
  }
};

onMounted(() => {
  const updateTransbankStatementStatus = localStorage.getItem('create_transbank_statement_status');
  if (updateTransbankStatementStatus === '1') {
    alertMessage.value = 'Cartola de Transbank procesada y agregada con éxito';
    localStorage.removeItem('create_transbank_statement_status');
    
    // Refrescar datos automáticamente después de mostrar el mensaje
    setTimeout(() => {
      getTransbankStatement();
    }, 100);
    
    // Limpiar el mensaje después de 5 segundos
    setTimeout(() => {
      alertMessage.value = '';
    }, 5000);
  } else {
    getTransbankStatement();
  }
});

const formatDate = (date: string): string => {
  if (!date) return '';

  // Forzar hora para evitar desfase por zona horaria
  const dateObj = new Date(date + 'T12:00:00');

  if (isNaN(dateObj.getTime())) return '';

  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const year = dateObj.getFullYear();

  return `${day}-${month}-${year}`;
};

watch(currentPage, () => {
    getTransbankStatement();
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
            <v-btn @click="createTransbankStatement" variant="flat" color="primary" size="small" rounded="md">
              <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
              Agregar
            </v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">Código de Transbank</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Monto</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="transbank_statement in transbank_statements" :key="transbank_statement.id">
              <td>
                {{ transbank_statement.code }}
              </td>
              <td>
                {{ transbank_statement.branch_office }}
              </td>
              <td>
                $. {{ formatNumber(transbank_statement.amount) }}
              </td>
              <td>
                {{ formatDate(transbank_statement.original_date) }}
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
          @input="getTransbankStatement"
        />
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>
