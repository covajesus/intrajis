<script setup lang="ts">
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

// Common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Refrescar Recaudaciones' });
const breadcrumbs = ref([
  { title: 'Resumenes', disabled: false, href: '#' },
  { title: 'Recaudaciones', disabled: false, href: '/collections' },
  { title: 'Refrescar Recaudaciones', disabled: true, href: '#' }
]);

const isLoading = ref(false);
const alertMessage = ref<string>('');
const branch_offices = ref<Array<{ id: number; branch_office: string }>>([]);
const branch_offices_with_all = ref<Array<{ id: number | string; branch_office: string }>>([]);

const formData = ref({
  branch_office_id: 'all' as number | string | null,
  since: '' as string,
  until: '' as string
});

const getBranchOffices = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/branch_offices/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    branch_offices.value = response.data.message;
    // Agregar la opción "Todas las sucursales" al inicio
    branch_offices_with_all.value = [
      { id: 'all', branch_office: 'Todas las sucursales' },
      ...branch_offices.value
    ];
  } catch (error: unknown) {
    console.error('Error al obtener sucursales:', error);
    if ((error as any)?.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

const submitForm = async () => {
  // Validación de fechas: si se selecciona una, la otra es obligatoria
  const hasSince = !!formData.value.since;
  const hasUntil = !!formData.value.until;
  
  if (hasSince && !hasUntil) {
    alertMessage.value = 'Si seleccionas una fecha "Desde", también debes seleccionar la fecha "Hasta"';
    return;
  }
  
  if (hasUntil && !hasSince) {
    alertMessage.value = 'Si seleccionas una fecha "Hasta", también debes seleccionar la fecha "Desde"';
    return;
  }

  isLoading.value = true;
  alertMessage.value = '';

  try {
    // Determinar qué parámetros tenemos
    const hasBranchOffice = formData.value.branch_office_id && formData.value.branch_office_id !== 'all';
    const hasDates = hasSince && hasUntil;
    
    // Convertir 'all' a 0 para todas las sucursales
    const branchOfficeId = formData.value.branch_office_id === 'all' ? 0 : formData.value.branch_office_id;
    
    // Construir la URL según los parámetros disponibles
    let url = 'http://127.0.0.1:8000/api/collections/cron';
    
    if (hasBranchOffice && hasDates) {
      // Caso 1: Todos los parámetros (sucursal + fechas)
      url = `${url}/${branchOfficeId}/${formData.value.since}/${formData.value.until}`;
    } else if (!hasBranchOffice && hasDates) {
      // Caso 2: Solo fechas (todas las sucursales)
      url = `${url}/${formData.value.since}/${formData.value.until}`;
    } else if (hasBranchOffice && !hasDates) {
      // Caso 3: Solo sucursal (últimos 30 días)
      url = `${url}/${branchOfficeId}`;
    } else {
      // Caso 4: Sin parámetros (todas las sucursales, últimos 30 días)
      // url ya está correcta
    }
    
    const response = await axios.get(url, {
      headers: { accept: 'application/json' }
    });
    
    if (response.data.message) {
      alertMessage.value = 'Recaudaciones actualizadas exitosamente';
      setTimeout(() => {
        router.push('/collections');
      }, 1500);
    }
  } catch (error) {
    console.error('Error al refrescar las recaudaciones:', error);
    alertMessage.value = 'Error al refrescar las recaudaciones';
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/collections');
};

onMounted(() => {
  getBranchOffices();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  
  <v-row>
    <v-alert v-if="alertMessage" :type="alertMessage.includes('Error') ? 'error' : 'success'">
      {{ alertMessage }}
    </v-alert>
    
    <v-col cols="12" md="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="!isLoading" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Refrescar Recaudaciones</h5>
          </div>
          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <!-- Sucursal -->
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Sucursal</v-label>
                <v-select
                  v-model="formData.branch_office_id"
                  :items="branch_offices_with_all"
                  item-title="branch_office"
                  item-value="id"
                  label="Selecciona una Sucursal"
                  color="primary"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                />
              </v-col>

              <!-- Desde -->
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Desde</v-label>
                <v-text-field
                  v-model="formData.since"
                  type="date"
                  label="Desde"
                  color="primary"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                />
              </v-col>

              <!-- Hasta -->
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Hasta</v-label>
                <v-text-field
                  v-model="formData.until"
                  type="date"
                  label="Hasta"
                  color="primary"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                />
              </v-col>
            </v-row>
          </v-card-text>

          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Refrescar
            </v-btn>
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack">
              <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Cancelar
            </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>
