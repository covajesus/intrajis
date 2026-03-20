<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

// Router
const router = useRouter();

// Interfaces
interface Report {
  id: number;
  cashier: string;
  rustdesk: string;
  anydesk: string;
  branch_office: string;
  available_folios: number;
  last_updated_date: string;
}

// Common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

// Breadcrumb configuration
const page = ref({ title: 'Reporte de última Actualización' });
const breadcrumbs = ref([
  { title: 'Informes', disabled: false, href: '#' },
  { title: 'Reporte de última Actualización', disabled: true, href: '#' }
]);

// Data references
const isLoading = ref(false);
const reports = ref<Report[]>([]);

const getReports = async () => {
  isLoading.value = true;

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/cashiers/latest_update', {
      headers: { accept: 'application/json' }
    });

    const rawData = response.data.message;
    const parsedData: Report[] = JSON.parse(rawData);
    reports.value = parsedData;

    console.log(reports.value);
  } catch (error: unknown) {
    console.error('Error al obtener las recaudaciones:', error);
    if ((error as any)?.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  } finally {
    isLoading.value = false;
  }
};

const formatDateTime = (dateStr: string): string => {
  if (!dateStr) return '';

  const date = new Date(dateStr);

  const pad = (n: number) => n.toString().padStart(2, '0');

  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1); // Meses van de 0 a 11
  const year = date.getFullYear();
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  const seconds = pad(date.getSeconds());

  return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
};

const isStale = (dateStr: string): boolean => {
  if (!dateStr) return true; // vací­o = obsoleto

  const date = new Date(dateStr);
  const now = new Date();

  const diffInMs = now.getTime() - date.getTime();
  const diffInHours = diffInMs / (1000 * 60 * 60);

  return diffInHours > 24;
};

const getBranchOffices = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    branch_offices.value = response.data.message || [];
  } catch (error: any) {
    console.error('Error al obtener las sucursales:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

onMounted(() => {
  getReports();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />

  <v-row>
    <v-alert type="error">Muestra la última actualización de la venta.</v-alert>

    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>

      <v-card v-if="isLoading == false" variant="outlined" elevation="1" class="bg-surface">
        <v-toolbar flat rounded="md" density="comfortable" class="stickyHeader bg-containerBg">
          <v-toolbar-title class="text-h5">Datos</v-toolbar-title>
          <v-col cols="12" class="text-end"> </v-col>
        </v-toolbar>
        <v-divider />
        <v-table class="bordered-table rounded-0" hover>
          <thead>
            <tr>
              <th>Id</th>
              <th>Caja</th>
              <th>Rustdesk</th>
              <th>Anydesk</th>
              <th>Fecha de Actualización</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="report in reports" :key="report.id" :class="{ 'stale-row': isStale(report.last_updated_date) }">
              <td style="font-size: 12px !important">{{ report.id }}</td>
              <td style="font-size: 12px !important">{{ report.cashier }}</td>
              <td style="font-size: 12px !important">{{ report.rustdesk }}</td>
              <td style="font-size: 12px !important">{{ report.anydesk }}</td>
              <td style="font-size: 12px !important">{{ formatDateTime(report.last_updated_date) }}</td>
            </tr>
          </tbody>
        </v-table>
      </v-card>
    </v-col>
  </v-row>
</template>

<style scoped>
.stickyHeader {
  position: sticky;
  top: 0;
  z-index: 1;
}

.stale-row {
  background-color: #ffcccc !important; /* rojo claro */
}
</style>
