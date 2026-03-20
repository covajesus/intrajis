<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter();

interface Capitulation {
  id: number;
  nombre: string;
  folio: string;
  total: number;
  fecha: string;
}

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';
import SvgSprite from '@/components/shared/SvgSprite.vue';

const page = ref({ title: 'Detalles de Pago de Rendiciones' });
const breadcrumbs = ref([
  { title: 'Contabilidad', disabled: false, href: '#' },
  { title: 'Pago de Rendiciones', disabled: false, href: '#' },
  { title: 'Detalles de Pago', disabled: true, href: '#' }
]);

const payment_types = ref([
  { id: 1, payment_type: 'Depósito' },
  { id: 2, payment_type: 'Transferencia Electrónica' },
  { id: 3, payment_type: 'Cheque' },
  { id: 4, payment_type: 'PAC' },
]);

const truncateText = (text: string, maxLength: number): string => {
  if (text.length > maxLength) {
    return text.substring(0, maxLength) + '...';
  }
  return text;
};


const formData = ref({
  payment_type_id: null as number | null,
  payment_date: null as string | null,
  comment: null as string | null
});

// Datos bancarios del usuario
const userBankData = ref<null | {
  rut: string;
  bank_account_name: string;
  bank_account_type_id: number;
  bank_account_number: string;
  bank_account_email: string;
  bank_account_type_name?: string;
}>(null);

const bankAccountTypes = [
  { id: 1, name: 'Cuenta Corriente' },
  { id: 2, name: 'Cuenta de Ahorro' },
  { id: 3, name: 'Cuenta Vista' }
];

const getUserBankData = async () => {
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/bank_account_users/by_rut/${rutParam}`);
    const data = response.data.message;
    if (data) {
      // Si el backend retorna un array, tomar el primero
      const user = Array.isArray(data) ? data[0] : data;
      user.bank_account_type_name = bankAccountTypes.find(t => t.id === user.bank_account_type_id)?.name || '';
      userBankData.value = user;
    }
  } catch (error) {
    userBankData.value = null;
  }
};

const total_to_pay = ref(0);
const capitulations = ref<Capitulation[]>([]);
const selectedIds = ref<number[]>([]);
const selectAll = ref(false);
const alertMessage = ref('');
const isLoading = ref(false);

const getCapitulations = async () => {
  isLoading.value = true;
  try {
    const response = await axios.get(
      `http://127.0.0.1:8000/api/capitulations/pay/details/${rutParam}`
    );
    
    const data = response.data.message;
    console.log(data);
    capitulations.value = data;
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Request failed with status code 401') {
      localStorage.removeItem('accessToken');
      window.location.reload();
    } else {
      console.error('Error al obtener la lista de rendiciones:', error);
    }
  } finally {
    isLoading.value = false;
  }
};

const submitForm = async () => {
  if (!formData.value.payment_type_id || !formData.value.payment_date || !formData.value.comment) {
    alert('Todos los campos son obligatorios.');
    return;
  }

  if (selectedIds.value.length === 0) {
    alert('Debes seleccionar al menos una rendición.');
    return;
  }

  const selectedCapitulations = selectedIds.value.map((id: number) => ({ id }));

  const data = {
    payment_type_id: formData.value.payment_type_id,
    payment_date: formData.value.payment_date,
    comment: formData.value.comment,
    selected_capitulations: selectedCapitulations,
  };

  try {
    console.log(data)
    await axios.post('http://127.0.0.1:8000/api/capitulations/pay', 
      data,
      {
        headers: { 'Content-Type': 'application/json' },
      });

    localStorage.setItem('pay_capitulations_status', '1');

    router.push('/pay-capitulations');
  } catch (error) {
    console.error('Error al enviar el formulario:', error);
    alert('Error al enviar el formulario.');
  }
};

const handleRowSelection = (id: number, total: number): void => {
  // Seleccionar o deseleccionar un checkbox individual
  if (selectedIds.value.includes(id)) {
    selectedIds.value = selectedIds.value.filter((selectedId) => selectedId !== id);
    total_to_pay.value = total_to_pay.value - total;
  } else {
    selectedIds.value.push(id);
    total_to_pay.value = total_to_pay.value + total;
  }

  // Verificar si todos los checkboxes están seleccionados
  selectAll.value = selectedIds.value.length === capitulations.value.length;
};

const handleSelectAll = (): void => {
  if (selectAll.value) {
    // Seleccionar todos los checkboxes
    selectedIds.value = capitulations.value.map((cap) => cap.id);
    // Sumar todos los montos
    total_to_pay.value = capitulations.value.reduce((total, cap) => total + cap.total, 0);
  } else {
    // Deseleccionar todos los checkboxes
    selectedIds.value = [];
    // Restablecer el total a 0
    total_to_pay.value = 0;
  }
};

watch(selectedIds, (newSelectedIds) => {
  // Sincronizar selectAll cuando cambie selectedIds
  selectAll.value = newSelectedIds.length === capitulations.value.length;
});

const formatNumber = (value: number | string): string => {
  if (!value || value === 0 || value === '0') return '0';
  // Convertir a número si es string
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '0';
  // Usar toLocaleString con configuración alemana que usa puntos como separadores de miles
  return num.toLocaleString('de-DE');
};

const formatDate = (date: string): string => {
  if (!date) return ''; // Si no hay fecha, retorna vacío
  const parts = date.split('-'); // Separa la fecha en partes
  return `${parts[2]}-${parts[1]}-${parts[0]}`; // Devuelve el formato DD-MM-YYYY
};

const getBack = () => {
  router.push('/pay-capitulations');
};

const route = useRoute();
const rutParam = route.params.rut as string;

// Llamar funciones necesarias al montar el componente
onMounted(() => {
  getCapitulations();
  getUserBankData();
});
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <v-card variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">

          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Rendiciones para RUT: {{ rutParam }}</h5>
            <v-card v-if="userBankData" class="mt-4 mb-2 pa-3" variant="outlined">
              <div class="d-flex flex-wrap align-center">
                <div class="me-6 mb-2"><strong>RUT:</strong> {{ userBankData.rut }}</div>
                <div class="me-6 mb-2"><strong>Nombre Cuenta:</strong> {{ userBankData.bank_account_name }}</div>
                <div class="me-6 mb-2"><strong>Tipo Cuenta:</strong> {{ userBankData.bank_account_type_name }}</div>
                <div class="me-6 mb-2"><strong>N° Cuenta:</strong> {{ userBankData.bank_account_number }}</div>
                <div class="me-6 mb-2"><strong>Correo:</strong> {{ userBankData.bank_account_email }}</div>
              </div>
            </v-card>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <v-col cols="12" lg="12">
                <div v-if="isLoading" class="loader-overlay text-center">
                  <img src="/public/assets/loader/loader.gif" alt="Cargando..." />
                </div>
                <v-table v-else class="bordered-table rounded-0" hover>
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
                        <th class="text-start text-uppercase text-caption font-weight-bold">Nombre</th>
                        <th class="text-start text-uppercase text-caption font-weight-bold">Folio</th>
                        <th class="text-start text-uppercase text-caption font-weight-bold">Total</th>
                        <th class="text-start text-uppercase text-caption font-weight-bold">Fecha</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="capitulation in capitulations" :key="capitulation.id">
                      <td style="font-size:10px !important;">
                        <input
                          type="checkbox"
                          :checked="selectedIds.includes(capitulation.id)"
                          @change="handleRowSelection(capitulation.id, capitulation.total)"
                          aria-label="select-row"
                        />
                      </td>
                      <td style="font-size:10px !important;">{{ truncateText(capitulation.nombre, 30) }}</td>
                      <td style="font-size:10px !important;">{{ capitulation.folio }}</td>
                      <td style="font-size:10px !important;">$. {{ formatNumber(capitulation.total) }}</td>
                      <td style="font-size:10px !important;">{{ formatDate(capitulation.fecha) }}</td>
                    </tr>
                  </tbody> 
                </v-table>
              </v-col>
              <v-divider></v-divider>
              <v-col cols="12" lg="12">
                <v-label class="mb-2"><strong>Total a pagar: &nbsp;</strong> $. {{ formatNumber(total_to_pay) }}</v-label>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Tipo de Pago</v-label>
                <v-select
                  color="primary"
                  label="Selecciona un Tipo de Pago"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.payment_type_id"
                  :items="payment_types"
                  item-title="payment_type"
                  item-value="id"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Fecha de Pago</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha de Pago"
                  variant="outlined"
                  density="comfortable"
                  aria-label="payment_date"
                  type="date"
                  hide-details
                  v-model="formData.payment_date"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="4">
                <v-label class="mb-2">Comentario (Banco - N° de Transferencia)</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Comentario"
                  variant="outlined"
                  density="comfortable"
                  aria-label="comment"
                  type="text"
                  hide-details
                  v-model="formData.comment"
                >
                </v-text-field>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Procesar Pago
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

<style scoped>
.loader-overlay {
  margin-top: 100px;
}
.bordered-table {
  border: 1px solid #e0e0e0;
}
</style>
