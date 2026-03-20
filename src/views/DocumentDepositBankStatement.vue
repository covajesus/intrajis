<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

interface BankStatement {
    id: number;
    deposit_id: number;
    branch_office: string;
    deposited_amount: number;
    bank_statement_amount: string;
    bank_statement_rut: string;
    deposit_number: string;
}

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Cartola de Depósitos' });
const selectedIds = ref<number[]>([]);
const selectAll = ref(false);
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
    title: 'Cartola de Depósitos',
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

const createDepositBankStatement = () => {
  router.push('/bank_statement_deposit/create');
};

const handleSelectAll = (): void => {
  if (selectAll.value) {
    selectedIds.value = bank_statements.value.map((bank_statement) => bank_statement.deposit_id);
  } else {
    selectedIds.value = [];
  }
};

const handleRowSelection = (id: number): void => {
  if (selectedIds.value.includes(id)) {
    selectedIds.value = selectedIds.value.filter((selectedId) => selectedId !== id);
  } else {
    selectedIds.value.push(id);
  }

  selectAll.value = selectedIds.value.length === bank_statements.value.length;
};

const getBankStatements = async () => {
  isLoading.value = true;
  try {
    const dataToSend = { page: currentPage.value };

    const response = await axios.post(
      'http://127.0.0.1:8000/api/bank_statements/get_comparation_pending_deposits_bank_statements',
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
  // Clear search form fields here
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

const acceptDepositBankStatement = async (id: number) => {
  const isConfirmed = confirm("¿Estás seguro de aceptar el depósito?");
  if (!isConfirmed) return;

  alertMessage.value = '';
  isLoading.value = true; // Mostrar loader global

  try {
    const response = await axios.get('http://127.0.0.1:8000/api/bank_statements/deposit/accept/' + id, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    alertMessage.value = 'Depósito aceptado correctamente.';
    getBankStatements();
  } catch (error) {
    console.error('Error al aceptar la cartola:', error);
    alert('Error al aceptar la cartola.');
  } finally {
    isLoading.value = false; // Ocultar loader global
  }
};

const processDepositBankStatement = async () => {
  if (selectedIds.value.length === 0) {
    alert('Debes seleccionar al menos un depósito para procesar.');
    return;
  }

  console.log(selectedIds)

  const isConfirmed = confirm("¿Estás seguro de aceptar los depósitos seleccionados?");
  if (!isConfirmed) return;

  alertMessage.value = '';

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/bank_statements/deposit/massive_accept', {
      deposit_ids: selectedIds.value,
    }, {
      headers: { 'Content-Type': 'application/json' }
    });

    alertMessage.value = 'Depósitos aceptados correctamente.';
    getBankStatements();
    selectedIds.value = [];
  } catch (error) {
    console.error('Error al procesar los depósitos:', error);
    alert('Error al procesar los depósitos.');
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
  if (searchActive.value) {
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
              <v-btn @click="createDepositBankStatement" variant="flat" color="primary" size="small" rounded="md">
                <SvgSprite name="custom-plus" style="width: 16px; height: 16px; margin-right: 8px;" />
                Agregar
              </v-btn>
              <v-btn @click="processDepositBankStatement" variant="flat" color="warning" size="small" rounded="md" class="ml-2">
                Procesar
              </v-btn>
            </template>
          </v-toolbar>
          <v-divider></v-divider>
          <v-table class="bordered-table rounded-0" hover>
            <thead class="bg-containerBg">
              <tr>
                <th class="text-start text-uppercase text-caption font-weight-bold">
                  <input
                    v-model="selectAll"
                    @change="handleSelectAll"
                    type="checkbox"
                    aria-label="select-all"
                    />
                </th>
                <th class="text-start text-uppercase text-caption font-weight-bold">N° de Depósito</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Sucursal</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Monto</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Monto de Cartola</th>
                <th class="text-start text-uppercase text-caption font-weight-bold"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="bank_statement in bank_statements" :key="bank_statement.id">
                <td v-if="bank_statement.branch_office != ''">
                  <input
                    type="checkbox"
                    :checked="selectedIds.includes(bank_statement.deposit_id)"
                    @change="handleRowSelection(bank_statement.deposit_id)"
                    aria-label="select-row"
                  />
                </td>
                <td v-if="bank_statement.branch_office != null">
                  {{ bank_statement.deposit_number }}
                </td>
                <td v-if="bank_statement.branch_office != null">
                  {{ bank_statement.branch_office }}
                </td>
                <td v-if="bank_statement.branch_office != null">
                  $. {{ formatNumber(bank_statement.deposited_amount) }}
                </td>
                <td v-if="bank_statement.branch_office != null">
                  $. {{ formatNumber(bank_statement.bank_statement_amount) }}
                </td>
                <td v-if="bank_statement.branch_office != null">

                  <v-btn color="success" aria-label="button" variant="flat" icon rounded="md" class="mx-2" @click="acceptDepositBankStatement(bank_statement.deposit_id)">
                    <SvgSprite name="custom-circle-check-outline" style="width: 20px; height: 20px" />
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
          />
        </v-card>
      </template>
    </v-col>
  </v-row>
</template>

<style scoped>
/* Custom styles for the table or components if needed */
</style>
