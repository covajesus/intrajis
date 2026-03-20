<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

interface ReceivedTributaryDocument {
  rut: string;
  supplier: string;
  total: number;
}

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Pago de Facturas' });
const breadcrumbs = ref([
  { title: 'Track', disabled: false, href: '#' },
  { title: 'Pago de Facturas', disabled: true, href: '#' }
]);

const pay_received_tributary_documents = ref<ReceivedTributaryDocument[]>([]);
const currentPage = ref(1);
const totalItems = ref(0);
const itemsPerPage = ref(10);
const alertMessage = ref<string>('');

const isLoading = ref(false);
const isSearching = ref(false);
const isRefreshing = ref(false);
const searchActive = ref(false);

const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

const grossTotal = computed(() => {
  return pay_received_tributary_documents.value.reduce((acc, item) => acc + item.total, 0);
});

const showReceivedTributaryDocumentDetail = (rut: string) => {
  router.push('/pay_received_tributary_document/detail/' + rut);
};

const getReceivedTributaryDocuments = async () => {
  isLoading.value = true;
  try {
    const params = { page: currentPage.value };
    const response = await axios.get('http://127.0.0.1:8000/api/received_tributary_documents/pay_totals', { params });
    const data = response.data.message;
    pay_received_tributary_documents.value = data.data.map((doc: any) => ({
      ...doc,
      total: Number(doc.total) || 0
    }));
    totalItems.value = data.total_items || data.data.length || 0;
    itemsPerPage.value = data.items_per_page || 10;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de facturas recibidas:', error);
    }
    pay_received_tributary_documents.value = [];
    totalItems.value = 0;
    itemsPerPage.value = 10;
  } finally {
    isLoading.value = false;
  }
};

const refreshForm = async () => {
  isRefreshing.value = true;
  isLoading.value = true;
  // Si hay filtros, lí­mpialos aquí­
  searchActive.value = false;
  currentPage.value = 1;
  await getReceivedTributaryDocuments();
  isRefreshing.value = false;
  isLoading.value = false;
};

const searchForm = async () => {
  isSearching.value = true;
  isLoading.value = true;
  searchActive.value = true;
  try {
    // Si tienes filtros, agrí©galos aquí­
    await getReceivedTributaryDocuments();
  } finally {
    isSearching.value = false;
    isLoading.value = false;
  }
};

watch(currentPage, async () => {
  isLoading.value = true;
  if (searchActive.value) {
    await searchForm();
  } else {
    await getReceivedTributaryDocuments();
  }
  isLoading.value = false;
});

onMounted(() => {
  const changeTributaryDocumentStatus = localStorage.getItem('pay_received_tributary_document_status');
  if (changeTributaryDocumentStatus === '1') {
    alertMessage.value = 'Factura recibida actualizada con éxito';
    localStorage.removeItem('pay_received_tributary_document_status');
  }
  getReceivedTributaryDocuments();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />

  <v-row>
    <v-alert v-if="alertMessage" type="success">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <template v-else>
        <v-card variant="outlined" elevation="0" class="bg-surface mt-8">
          <v-toolbar
            flat
            class="px-2 position-sticky stickyHeader bg-containerBg d-flex justify-space-between"
            rounded="md"
            color="inherit"
            density="comfortable"
            style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
          >
            <v-toolbar-title class="text-h5">Datos</v-toolbar-title>
            <div class="text-caption font-weight-bold me-4">
              Total Bruto a Pagar: ${{ formatNumber(grossTotal) }}
            </div>
          </v-toolbar>
          <v-divider></v-divider>
          <v-table class="bordered-table rounded-0" hover>
            <thead class="bg-containerBg">
              <tr>
                <th class="text-start text-uppercase text-caption font-weight-bold">Proveedor</th>
                <th class="text-start text-uppercase text-caption font-weight-bold">Monto Bruto</th>
                <th class="text-start text-uppercase text-caption font-weight-bold"></th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="pay_received_tributary_document in pay_received_tributary_documents"
                :key="pay_received_tributary_document.rut"
              >
                <td style="font-size: 10px !important">{{ pay_received_tributary_document.supplier }}</td>
                <td style="font-size: 10px !important">
                  $. {{ formatNumber(pay_received_tributary_document.total) }}
                </td>
                <td>
                  <v-btn
                    color="warning"
                    aria-label="button"
                    variant="flat"
                    icon
                    rounded="md"
                    class="mx-2"
                    @click="showReceivedTributaryDocumentDetail(pay_received_tributary_document.rut)"
                  >
                    <SvgSprite name="custom-eye" style="width: 20px; height: 20px" />
                  </v-btn>
                </td>
              </tr>
              <tr v-if="pay_received_tributary_documents.length === 0">
                <td colspan="3" class="text-center">No hay datos para mostrar</td>
              </tr>
            </tbody>
          </v-table>
        </v-card>
      </template>
    </v-col>
  </v-row>
</template>
