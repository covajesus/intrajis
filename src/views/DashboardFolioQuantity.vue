<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';

// Interfaces
interface Report {
  id: number;
  cashier: string;
  rustdesk: string;
  anydesk: string;
  branch_office: string;
  available_folios: number;
}

// Common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

// Breadcrumb configuration
const page = ref({ title: 'Reporte de Cantidad de Folios' });
const breadcrumbs = ref([
  { title: 'Informes', disabled: false, href: '#' },
  { title: 'Reporte de Cantidad de Folios', disabled: true, href: '#' }
]);

// Data references
const isLoading = ref(false);
const reports = ref<Report[]>([]);

const getReports = async () => {
  isLoading.value = true;

  try {
    const response = await axios.get('http://127.0.0.1:8000/api/folios/get_quantity_per_cashier', {
      headers: { accept: 'application/json' }
    });

    const rawData = response.data.message;
    const parsedData: Report[] = JSON.parse(rawData);
    reports.value = parsedData;

    console.log(reports.value);
  } catch (error: unknown) {
    console.error('Error al obtener las recaudaciones:', error);
    if ((error as Error)?.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  } finally {
    isLoading.value = false;
  }
};

const refreshForm = async () => {
  try {
    // Ejecutar el cron job para actualizar folios disponibles
    await axios.get('http://127.0.0.1:8000/api/cashiers/available_folios/cron', {
      headers: { accept: 'application/json' }
    });
    
    // Luego refrescar los datos mostrados
    await getReports();
  } catch (error: unknown) {
    console.error('Error al ejecutar el refresh:', error);
    if ((error as Error)?.message === 'Request failed with status code 401') {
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
    <v-alert type="error">Solo se van a mostrar las cajas con menos de 4000 folios</v-alert>
    <v-col cols="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>

      <v-card v-if="isLoading == false" variant="outlined" elevation="1" class="bg-surface">
        <v-toolbar flat rounded="md" density="comfortable" class="stickyHeader bg-containerBg">
          <v-toolbar-title class="text-h5">Datos</v-toolbar-title>
          <v-spacer />
          <v-btn
            color="warning"
            rounded="md"
            variant="flat"
            size="small"
            class="me-4"
            @click="refreshForm"
          >
            <SvgSprite name="custom-refresh-2" class="mr-1" style="font-size: 14px;" />
            Refrescar
          </v-btn>
        </v-toolbar>
        <v-divider />
        <v-table class="bordered-table rounded-0" hover>
          <thead>
            <tr>
              <th>Id</th>
              <th>Sucursal</th>
              <th>Caja</th>
              <th>Folios Disponibles</th>
              <th>Rustdesk</th>
              <th>Anydesk</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="report in reports" :key="report.id">
              <td style="font-size: 12px !important">{{ report.id }}</td>
              <td style="font-size: 12px !important">{{ report.branch_office }}</td>
              <td style="font-size: 12px !important">{{ report.cashier }}</td>
              <td style="font-size: 12px !important">{{ report.available_folios }}</td>
              <td style="font-size: 12px !important">{{ report.rustdesk }}</td>
              <td style="font-size: 12px !important">{{ report.anydesk }}</td>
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
</style>
