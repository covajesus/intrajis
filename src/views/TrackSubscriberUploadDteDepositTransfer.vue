<script setup lang="ts">
import { ref, watch } from 'vue';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';

const router = useRouter(); // Inicializa el router

// common components
import BaseBreadcrumb from '@/components/shared/BaseBreadcrumb.vue';

const page = ref({ title: 'Cargar Depósito o Transferencia' });
const breadcrumbs = ref([
    { title: 'Track', disabled: false, href: '#' },
    { title: 'Emitidas', disabled: false, href: '#' },
    { title: 'Cargar Depósito o Transferencia', disabled: true, href: '#' }
]);

const route = useRoute();
const dteId = route.params.id as string;

const payment_types = ref([
  { value: 1, payment_type: 'Depósito' },
  { value: 3, payment_type: 'Transferencia' }
]); 

const formData = ref({
  payment_type_id: null,
  deposited_amount: null,
  deposit_date: null,
  payment_number: null,
  file: null,
});

const alertMessage = ref('');
let show_deposit = ref(false);
let show_electronic_transfer = ref(false);
const isLoading = ref(false);



const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

const submitForm = async () => {
  isLoading.value = true; // Activamos el estado de carga
  alertMessage.value = ''; // Reseteamos el mensaje de alerta
  const accessToken = localStorage.getItem('accessToken');

  if (!accessToken) {
    alertMessage.value = 'No se encontrí el token de acceso. Por favor, inicia sesión nuevamente.';
    isLoading.value = false; // Desactivamos el estado de carga
    scrollToTop();
    return;
  }

  if (!formData.value.deposited_amount || !formData.value.deposit_date || !formData.value.payment_number || !formData.value.file) {
    alertMessage.value = 'Por favor, completa todos los campos requeridos.';
    isLoading.value = false; // Desactivamos el estado de carga
    scrollToTop();
    return;
  }

  const fd = new FormData();

  if (formData.value.payment_type_id === 'Depósito') {
    formData.value.payment_type_id = 1;
  } else {
    formData.value.payment_type_id = 3;
  }

  fd.append('dte_id', dteId);
  fd.append('payment_type_id', formData.value.payment_type_id);
  fd.append('payment_number', formData.value.payment_number);
  fd.append('deposited_amount', formData.value.deposited_amount);
  fd.append('deposit_date', formData.value.deposit_date);
  fd.append('support', formData.value.file);

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/dtes/upload_deposit_transfer', fd, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    localStorage.setItem('upload_dte_deposit_transfer_status', '1');

    router.push('/created_subscriber_tickets_bills');
  } catch (error) {
    console.error('Error al guardar el depósito o transferencia:', error);
    alert('Error al guardar el depósito o transferenciaa.');
  } finally {
    isLoading.value = false; // Desactivamos el estado de carga
  }
};

const getBack = () => {
  router.push('/created_subscriber_tickets_bills');
};



watch(
  () => formData.value.payment_type_id,  // Watch for changes to branch_office_id
  (newValue, oldValue) => {
    if (newValue !== oldValue) {
      if (newValue === 'Depósito') {
        show_deposit.value = true;
        show_electronic_transfer.value = false;
      }

      if (newValue === 'Transferencia') {
        show_electronic_transfer.value = true;
        show_deposit.value = false;
      }
    }
  }
);
</script>

<template>
  <BaseBreadcrumb :title="page.title" :breadcrumbs="breadcrumbs" />
  <v-row>
    <v-alert v-if="alertMessage" type="error">
      {{ alertMessage }}
    </v-alert>
    <v-col cols="12" md="12">
      <div v-if="isLoading" class="loader-overlay text-center">
        <img src="/public/assets/loader/loader.gif" alt="Cargando..." />
      </div>
      <v-card v-if="isLoading == false" variant="flat" rounded="lg">
        <v-card variant="outlined" rounded="lg">
          <div class="pa-5">
            <h5 class="text-subtitle-1 mb-0">Datos</h5>
          </div>

          <v-divider></v-divider>
          <v-card-text>
            <v-row>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Tipo de Pago</v-label>
                <v-select
                  color="primary"
                  label="Selecciona Tipo de Pago"
                  density="comfortable"
                  variant="outlined"
                  hide-details
                  v-model="formData.payment_type_id"
                  :items="payment_types"
                  item-title="payment_type"
                  item-value="id"
                   @change="shouldShowDepositNumber"
                >
                </v-select>
              </v-col>
              <v-col cols="12" lg="6" v-if="show_deposit">
                <v-label class="mb-2">N° de Depósito</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Ingresa Número de Depósito"
                  variant="outlined"
                  density="comfortable"
                  aria-label="payment_number"
                  type="text"
                  hide-details
                  v-mask="['AA-##########']"
                  v-model="formData.payment_number"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6" v-if="show_electronic_transfer">
                <v-label class="mb-2">N° de Transferencia</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Ingresa Número de Transferencia"
                  variant="outlined"
                  density="comfortable"
                  aria-label="payment_number"
                  type="number"
                  hide-details
                  v-model="formData.payment_number"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Monto Pagado</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Monto Pagado"
                  variant="outlined"
                  density="comfortable"
                  aria-label="deposited_amount"
                  type="number"
                  hide-details
                  v-model="formData.deposited_amount"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Fecha del Pago</v-label>
                <v-text-field
                  color="primary"
                  single-line
                  label="Fecha del Paago"
                  variant="outlined"
                  density="comfortable"
                  aria-label="deposit_date"
                  type="date"
                  hide-details
                  v-model="formData.deposit_date"
                >
                </v-text-field>
              </v-col>
              <v-col cols="12" lg="6">
                <v-label class="mb-2">Fotografía</v-label>
                <v-file-input
                  v-model="formData.file"
                  label="Selecciona un archivo"
                  accept=".jpg,.png,.pdf"
                  outlined
                  dense
                ></v-file-input>
              </v-col>
            </v-row>
          </v-card-text>
          <v-col cols="12" class="text-end">
            <v-btn color="primary" rounded="md" variant="flat" class="me-4" @click="submitForm">
              <SvgSprite name="custom-square-check-outline" style="width: 16px; height: 16px; margin-right: 8px;" />
              Guardar
            </v-btn>
            
            <v-btn color="error" rounded="md" variant="outlined" @click="getBack" ><SvgSprite name="custom-close-circle-outline" style="width: 16px; height: 16px; margin-right: 8px;" />Cancelar </v-btn>
          </v-col>
        </v-card>
      </v-card>
    </v-col>
  </v-row>
</template>


