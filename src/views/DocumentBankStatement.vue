<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

interface BankStatement {
    id: number;
    branch_office_id: number;
    measure_value: string;
    added_date: string;
    branch_office: string;
}

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Formulario de Siniestro' });
const breadcrumbs = ref([
  {
    title: 'Documentos',
    disabled: false,
    href: '#'
  },
  {
    title: 'Formulario de Siniestro',
    disabled: true,
    href: '#'
  }
]);

const bank_statements = ref<BankStatement[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const totalAvailableReceipts = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');

const createSinister = () => {
  router.push('/sinister/create');
};

const getBankStatements = async () => {
  try {
    const dataToSend = { page: currentPage.value };

    const response = await axios.post(
      'http://127.0.0.1:8000/api/bank_statements/get_comparation_pending_dtes_bank_statements',
      dataToSend,
      {
        headers: {
          accept: 'application/json',
        },
      }
    );
    const data = response.data.message;
    bank_statements.value = data.data;
    totalItems.value = data.total_items;
    totalAvailableReceipts.value = data.total_available_receipts;
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de siniestros:', error);
    }
  }
};

onMounted(() => {
    getBankStatements();
});

watch(currentPage, () => {
    getBankStatements();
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
            <v-btn @click="createSinister" variant="flat" color="primary" size="small" rounded="md"><SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />Agregar</v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        <v-table class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold">RUT</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Cliente</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Folio</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Monto de DTE</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Monto de Cartola</th>
              <th class="text-start text-uppercase text-caption font-weight-bold"></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="bank_statement in bank_statements" :key="bank_statement.id">
              <td>{{ bank_statement.rut }}</td>
              <td>
                {{ bank_statement.customer }}
              </td>
              <td>
                {{ bank_statement.branch_office }}
              </td>
              <td>
                {{ bank_statement.folio }}
              </td>
              <td>
                {{ bank_statement.amount }}
              </td>
              <td>
                {{ bank_statement.bank_statement_amount }}
              </td>
              <tr>

                <v-btn color="success" aria-label="button" variant="flat" icon rounded="md" class="mx-2" @click="downloadSinister(bank_statement.id)">
                  <SvgSprite name="custom-download-outline" style="width: 20px; height: 20px" />
                </v-btn>
              </tr>
            </tr>
          </tbody>
        </v-table>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>

