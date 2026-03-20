<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

interface BankStatement {
    id: number;
    rut: string;
    customer: string;
    folio: number;
    branch_office: string;
    amount: number;
    bank_statement_period: string;
    bank_statement_amount: string;
    bank_statement_rut: string;
    deposit_number: string;
}

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Cartola de Abonados' });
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
    title: 'Cartola de Abonados',
    disabled: true,
    href: '#'
  }
]);

const bank_statements = ref<BankStatement[]>([]);
const currentPage = ref(1);
const itemsPerPage = ref(99999999);
const alertMessage = ref<string>('');

const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);

const createSinister = () => {
  router.push('/bank_statement_dte/create');
};

const getBankStatements = async () => {
  isLoading.value = true;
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
    itemsPerPage.value = data.items_per_page;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la cartola:', error);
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
    // Implement search logic here
  } catch (error) {
    console.error('Error during search:', error);
  } finally {
    isSearching.value = false;
    isLoading.value = false;
  }
};

const refreshForm = async () => {
  isRefreshing.value = true;
  isLoading.value = true;
  // Clear search form fields
  searchActive.value = false;
  currentPage.value = 1;
  await getBankStatements();
  isRefreshing.value = false;
  isLoading.value = false;
};

const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const acceptCustomerBankStatement = async (id: number, deposit_date: string) => {
  const isConfirmed = confirm("¿Estás seguro de aceptar el depósito del abonado?");
  if (!isConfirmed) return;

  alertMessage.value = '';
  isLoading.value = true; // Mostrar loader global

  try {
    const response = await axios.get('http://127.0.0.1:8000/api/bank_statements/customer/accept/' + id + '/' + deposit_date, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    alertMessage.value = 'Depósito de abonado aceptado correctamente.';
    getBankStatements();
  } catch (error) {
    console.error('Error al aceptar la cartola:', error);
    alert('Error al aceptar la cartola.');
  } finally {
    isLoading.value = false; // Ocultar loader global
  }
};

onMounted(() => {
  const updateBankStatementStatus = localStorage.getItem('create_bank_statement_status');
  if (updateBankStatementStatus === '1') {
    alertMessage.value = 'Cartola agregada con éxito';
    localStorage.removeItem('create_bank_statement_status');
  }

  getBankStatements();
});

watch(currentPage, async () => {
  isLoading.value = true;
  if (
    searchActive.value
    // Add condition to check if filters are active
  ) {
    await searchForm();
  } else {
    await getBankStatements();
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
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <template v-else>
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
              <v-btn @click="createSinister" variant="flat" color="primary" size="small" rounded="md">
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
                <th class="text-start text-uppercase text-caption font-weight-bold">Cliente</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Folio</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Monto</th>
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
                  {{ bank_statement.folio }}
                </td>
                <td>
                  {{ bank_statement.branch_office }}
                </td>
                <td>
                  $. {{ formatNumber(bank_statement.amount) }}
                </td>
                <td>
                  $. {{ formatNumber(bank_statement.bank_statement_amount) }}
                </td>
                <tr>

                  <v-btn color="success" aria-label="button" variant="flat" icon rounded="md" class="mx-2" @click="acceptCustomerBankStatement(bank_statement.folio, bank_statement.deposit_date)">
                    <SvgSprite name="custom-circle-check-outline" style="width: 20px; height: 20px" />
                  </v-btn>
                </tr>
              </tr>
            </tbody>
          </v-table>
          <v-pagination
            v-if="totalItems > 0"
            v-model="currentPage"
            :length="Math.ceil(totalItems / itemsPerPage)"
            :total-visible="7"
          />
        </v-card>
      </template>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>
