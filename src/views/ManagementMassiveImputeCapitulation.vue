<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const router = useRouter();

import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const page = ref({ title: 'Imputar Masivo' });
const breadcrumbs = ref([
  { title: 'Rendiciones', disabled: false, href: '/capitulations' },
  { title: 'Imputar Masivo', disabled: true, href: '#' }
]);

interface CapitulationItem {
  id: number;
  full_name: string;
  expense_type_id: number | null;
  amount: number;
  document_date: string | null;
  selected: boolean;
}

const period = ref<string>('');
const allCapitulations = ref<CapitulationItem[]>([]); // Todos los datos cargados
const capitulationItems = ref<CapitulationItem[]>([]); // Datos filtrados por período
const expense_types = ref([]);
const isLoading = ref(false);
const isLoadingData = ref(false); // Para la carga inicial
const alertMessage = ref<string>('');
const successMessage = ref<string>('');

// Obtener tipos de gastos
const getExpenseTypes = async () => {
  const accessToken = localStorage.getItem('accessToken');
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/expense_types/', {
      headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
    });
    expense_types.value = response.data.message;
  } catch (error: any) {
    console.error('Error al obtener los tipos de gastos:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    }
  }
};

// Cargar todos los datos al inicio
const loadAllCapitulations = async () => {
  isLoadingData.value = true;
  alertMessage.value = '';
  
  const accessToken = localStorage.getItem('accessToken');
  try {
    console.log('Cargando todas las capitulaciones...');
    
    // Usar status_id = 13 (Pagada) para importación masiva
    const status_id = 13;
    
    const response = await axios.get(
      `http://127.0.0.1:8000/api/capitulations/list/${status_id}`,
      {
        headers: { accept: 'application/json', Authorization: `Bearer ${accessToken}` }
      }
    );

    console.log('Respuesta del servidor:', response.data);
    const data = response.data.message;
    
    // El endpoint devuelve un array directamente en message
    let capitulationsArray: any[] = [];
    if (Array.isArray(data)) {
      capitulationsArray = data;
    } else if (data && data.data && Array.isArray(data.data)) {
      capitulationsArray = data.data;
    }
    
    if (capitulationsArray.length > 0) {
      allCapitulations.value = capitulationsArray.map((item: any) => ({
        id: item.id,
        full_name: item.full_name || '',
        expense_type_id: item.expense_type_id || null,
        amount: item.amount || 0,
        document_date: item.document_date || null,
        selected: false
      }));
      console.log('Total de items cargados:', allCapitulations.value.length);
      console.log('Primer item de ejemplo:', allCapitulations.value[0]);
      
      // Siempre mostrar todos los items inicialmente
      capitulationItems.value = allCapitulations.value;
      
      // Si hay un período seleccionado, filtrar
      if (period.value) {
        filterByPeriod();
      }
    } else {
      allCapitulations.value = [];
      capitulationItems.value = [];
      alertMessage.value = '';
    }
  } catch (error: any) {
    console.error('Error al cargar las rendiciones:', error);
    console.error('Detalles del error:', error.response?.data);
    
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else if (error.response?.status === 404) {
      alertMessage.value = 'Endpoint no encontrado. Verifique que el endpoint esté implementado en el backend.';
      allCapitulations.value = [];
    } else {
      alertMessage.value = error.response?.data?.detail || error.response?.data?.message || 'Error al cargar los datos. Verifique la consola para más detalles.';
      allCapitulations.value = [];
    }
  } finally {
    isLoadingData.value = false;
  }
};

// Función para parsear fecha en formato DD-MM-YYYY
const parseDate = (dateString: string): Date | null => {
  if (!dateString) return null;
  
  // Formato esperado: "05-02-2026" (DD-MM-YYYY)
  const parts = dateString.split('-');
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);
    
    if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
      return new Date(year, month - 1, day);
    }
  }
  
  // Si no coincide el formato, intentar parsear como fecha estándar
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? null : date;
};

// Filtrar datos por período (sin hacer nueva petición)
const filterByPeriod = () => {
  if (!period.value) {
    // Si no hay período, mostrar todos los items
    capitulationItems.value = allCapitulations.value;
    console.log('Sin período seleccionado, mostrando todos los items:', capitulationItems.value.length);
    return;
  }

  const [year, month] = period.value.split('-').map(Number);
  console.log(`Filtrando por período: año=${year}, mes=${month}`);
  
  capitulationItems.value = allCapitulations.value.filter((item: any) => {
    if (item.document_date) {
      const itemDate = parseDate(item.document_date);
      if (itemDate) {
        const itemYear = itemDate.getFullYear();
        const itemMonth = itemDate.getMonth() + 1;
        const matches = itemYear === year && itemMonth === month;
        if (matches) {
          console.log(`Item ${item.id} coincide: fecha=${item.document_date}, año=${itemYear}, mes=${itemMonth}`);
        }
        return matches;
      } else {
        console.log(`No se pudo parsear la fecha: ${item.document_date} para item ${item.id}`);
      }
    }
    return false;
  });

  alertMessage.value = '';
  console.log(`Items filtrados para período ${period.value}:`, capitulationItems.value.length);
  console.log('Items filtrados:', capitulationItems.value);
};

// Watch para filtrar datos cuando cambia el período
watch(period, () => {
  filterByPeriod();
});

// Actualizar tipo de gasto de un item
const updateExpenseType = (item: CapitulationItem, expenseTypeId: number | null) => {
  item.expense_type_id = expenseTypeId;
};

// Toggle selección de un item
const toggleSelection = (item: CapitulationItem) => {
  item.selected = !item.selected;
};

// Seleccionar todos
const selectAll = () => {
  capitulationItems.value.forEach(item => {
    item.selected = true;
  });
};

// Deseleccionar todos
const deselectAll = () => {
  capitulationItems.value.forEach(item => {
    item.selected = false;
  });
};

// Formatear número con puntos de miles
const formatNumber = (value: number): string => {
  if (!value) return '0';
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
};

// Enviar formulario
const submitForm = async () => {
  if (!period.value) {
    alertMessage.value = 'Debe seleccionar un período para imputar';
    return;
  }

  const selectedItems = capitulationItems.value.filter(item => item.selected);
  if (selectedItems.length === 0) {
    alertMessage.value = 'Debe seleccionar al menos una rendición';
    return;
  }

  // Validar que todos los items seleccionados tengan tipo de gasto
  const itemsWithoutExpenseType = selectedItems.filter(item => !item.expense_type_id);
  if (itemsWithoutExpenseType.length > 0) {
    alertMessage.value = 'Todos los items seleccionados deben tener un tipo de gasto asignado';
    return;
  }

  isLoading.value = true;
  alertMessage.value = '';
  successMessage.value = '';

  const accessToken = localStorage.getItem('accessToken');
  try {
    // Payload con el período y las rendiciones seleccionadas: id y expense_type_id
    const payload = {
      period: period.value,
      items: selectedItems.map(item => ({
        id: item.id,
        expense_type_id: item.expense_type_id
      }))
    };

    console.log('Payload a enviar:', payload);

    const response = await axios.post(
      'http://127.0.0.1:8000/api/capitulations/massive_impute_all',
      payload,
      {
        headers: { 
          'Content-Type': 'application/json',
          'accept': 'application/json', 
          'Authorization': `Bearer ${accessToken}` 
        }
      }
    );

    console.log('Respuesta del servidor:', response.data);

    successMessage.value = 'Imputación masiva realizada con éxito';
    setTimeout(() => {
      router.push('/capitulations');
    }, 1500);
  } catch (error: any) {
    console.error('Error al realizar la imputación masiva:', error);
    if (error.response?.status === 401) {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      alertMessage.value = error.response?.data?.detail || error.response?.data?.message || 'Error al realizar la imputación masiva';
    }
  } finally {
    isLoading.value = false;
  }
};

const getBack = () => {
  router.push('/capitulations');
};

onMounted(() => {
  getExpenseTypes();
  loadAllCapitulations(); // Cargar todos los datos al inicio
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  
  <v-row>
    <v-alert v-if="successMessage" type="success" class="mb-4">
      {{ successMessage }}
    </v-alert>
    <v-alert v-if="alertMessage" type="error" class="mb-4">
      {{ alertMessage }}
    </v-alert>

    <v-col cols="12" md="12">
      <div v-if="isLoadingData" class="loader-overlay text-center">
        <img src="/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      
      <template v-if="!isLoadingData">
        <v-col cols="12">
          <v-card variant="outlined" rounded="lg">
            <div class="pa-5">
              <h5 class="text-subtitle-1 mb-0">Seleccionar Período</h5>
            </div>
            <v-divider></v-divider>
            <v-card-text>
              <v-row>
                <v-col cols="12" md="4">
                  <v-label class="mb-2">Período (Mes y Año)</v-label>
                  <v-text-field
                    color="primary"
                    single-line
                    label="Selecciona Mes y Año"
                    density="comfortable"
                    variant="outlined"
                    type="month"
                    hide-details
                    v-model="period"
                  >
                  </v-text-field>
                </v-col>
              </v-row>
            </v-card-text>
          </v-card>
        </v-col>

        <!-- Mensaje cuando no hay datos iniciales -->
        <v-col cols="12" v-if="!period && allCapitulations.length === 0">
          <v-card variant="outlined" rounded="lg">
            <v-card-text class="text-center py-12">
              <div class="d-flex flex-column align-center">
                <p class="text-h6 text-medium-emphasis mb-2">No se encontraron rendiciones para imputar</p>
                <p class="text-body-2 text-medium-emphasis">No hay rendiciones disponibles en el sistema</p>
              </div>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" v-if="allCapitulations.length > 0">
      <v-card variant="outlined" rounded="lg">
        <v-toolbar
          flat
          class="px-2 position-sticky stickyHeader bg-containerBg"
          rounded="md"
          color="inherit"
          density="comfortable"
          style="border-bottom-left-radius: 0 !important; border-bottom-right-radius: 0 !important"
        >
          <v-toolbar-title class="text-h5">
            Listado de Rendiciones
            <span v-if="period" class="text-caption text-medium-emphasis ml-2">
              (Filtrado por período: {{ period }})
            </span>
            <span v-else class="text-caption text-medium-emphasis ml-2">
              (Total: {{ allCapitulations.length }})
            </span>
          </v-toolbar-title>
          <template v-slot:append v-if="capitulationItems.length > 0">
            <v-btn 
              @click="selectAll" 
              variant="text" 
              color="primary" 
              size="small" 
              rounded="md"
              class="me-2"
            >
              Seleccionar Todos
            </v-btn>
            <v-btn 
              @click="deselectAll" 
              variant="text" 
              color="secondary" 
              size="small" 
              rounded="md"
            >
              Deseleccionar Todos
            </v-btn>
          </template>
        </v-toolbar>
        <v-divider></v-divider>
        
        <div v-if="capitulationItems.length === 0" class="text-center py-12">
          <div class="d-flex flex-column align-center">
            <p class="text-h6 text-medium-emphasis mb-2">No se encontraron rendiciones para imputar</p>
            <p class="text-body-2 text-medium-emphasis" v-if="period">
              No hay rendiciones disponibles para el período seleccionado
            </p>
            <p class="text-body-2 text-medium-emphasis" v-else>
              No hay rendiciones disponibles
            </p>
          </div>
        </div>

        <v-table v-else class="bordered-table rounded-0" hover>
          <thead class="bg-containerBg">
            <tr>
              <th class="text-start text-uppercase text-caption font-weight-bold" style="width: 50px;">
                <v-checkbox
                  :model-value="capitulationItems.every(item => item.selected)"
                  :indeterminate="capitulationItems.some(item => item.selected) && !capitulationItems.every(item => item.selected)"
                  @click="capitulationItems.every(item => item.selected) ? deselectAll() : selectAll()"
                  hide-details
                  density="compact"
                ></v-checkbox>
              </th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Colaborador</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Tipo de Gasto</th>
              <th class="text-start text-uppercase text-caption font-weight-bold">Monto</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in capitulationItems" :key="item.id">
              <td>
                <v-checkbox
                  v-model="item.selected"
                  hide-details
                  density="compact"
                ></v-checkbox>
              </td>
              <td>{{ item.full_name }}</td>
              <td>
                <v-select
                  v-model="item.expense_type_id"
                  :items="expense_types"
                  item-title="expense_type"
                  item-value="id"
                  placeholder="Selecciona un Tipo de Gasto"
                  color="primary"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  style="max-width: 300px;"
                  @update:model-value="(value: number | null) => updateExpenseType(item, value)"
                ></v-select>
              </td>
              <td>$. {{ formatNumber(item.amount) }}</td>
            </tr>
          </tbody>
        </v-table>
        
        <v-divider v-if="capitulationItems.length > 0"></v-divider>
        <v-card-text v-if="capitulationItems.length > 0">
          <v-col cols="12" class="text-end">
            <v-btn 
              color="primary" 
              rounded="md" 
              variant="flat" 
              class="me-4" 
              @click="submitForm"
              :loading="isLoading"
              :disabled="isLoading"
            >
              Imputar
            </v-btn>
            <v-btn 
              color="error" 
              rounded="md" 
              variant="outlined" 
              @click="getBack"
            >
              <SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Cancelar
            </v-btn>
          </v-col>
        </v-card-text>
      </v-card>
    </v-col>
      </template>
    </v-col>
  </v-row>
</template>

<style scoped>
.loader-overlay {
  margin-top: 20px;
}
</style>
